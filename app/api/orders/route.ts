import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"
import { sendEmail } from "@/lib/email"
import { orderConfirmationEmail } from "@/lib/email-templates-orders"

// Phone validation
const PHONE_REGEX = /^[0-9]{10,15}$/
// Pincode validation
const PINCODE_REGEX = /^[0-9]{4,10}$/
// Valid payment methods
const VALID_PAYMENT_METHODS = ["cod", "upi", "card"]

export async function GET() {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const orders = await db
      .collection("orders")
      .find({ userId: auth.userId })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ orders })
  } catch (error) {
    console.error("Orders fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: "Please login to place an order" }, { status: auth.status })
    }

    const body = await request.json()
    const { items, shippingAddress, paymentMethod, couponCode, discount = 0 } = body

    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 })
    }

    // Validate each item
    for (const item of items) {
      if (!item.productId || !item.name || typeof item.price !== "number" || typeof item.quantity !== "number") {
        return NextResponse.json({ error: "Invalid cart item" }, { status: 400 })
      }
      if (item.price < 0 || item.quantity < 1) {
        return NextResponse.json({ error: "Invalid item price or quantity" }, { status: 400 })
      }
    }

    if (!shippingAddress || typeof shippingAddress !== "object") {
      return NextResponse.json({ error: "Shipping address is required" }, { status: 400 })
    }

    // Validate and sanitize shipping address fields
    const { name, phone, street, city, state, pincode } = shippingAddress
    if (!name || !phone || !street || !city || !state || !pincode) {
      return NextResponse.json({ error: "All address fields are required" }, { status: 400 })
    }

    const sanitizedAddress = {
      name: String(name).trim().slice(0, 100),
      phone: String(phone).trim().replace(/\s/g, ""),
      street: String(street).trim().slice(0, 500),
      city: String(city).trim().slice(0, 100),
      state: String(state).trim().slice(0, 100),
      pincode: String(pincode).trim(),
    }

    if (sanitizedAddress.name.length < 2) {
      return NextResponse.json({ error: "Name must be at least 2 characters" }, { status: 400 })
    }

    if (!PHONE_REGEX.test(sanitizedAddress.phone)) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 })
    }

    if (!PINCODE_REGEX.test(sanitizedAddress.pincode)) {
      return NextResponse.json({ error: "Invalid PIN code" }, { status: 400 })
    }

    // Validate payment method
    const validPaymentMethod = VALID_PAYMENT_METHODS.includes(paymentMethod) ? paymentMethod : "cod"

    // Validate discount
    const validDiscount = typeof discount === "number" && discount >= 0 ? discount : 0

    const db = await getDatabase()

    // Verify products exist and get current prices (prevent price manipulation)
    const productIds = items.map((item: any) => {
      if (ObjectId.isValid(item.productId)) {
        return new ObjectId(item.productId)
      }
      return null
    }).filter(Boolean)

    const products = await db.collection("products").find({
      _id: { $in: productIds }
    }).toArray()

    const productMap = new Map(products.map(p => [p._id.toString(), p]))

    // Recalculate with verified prices
    let subtotal = 0
    const verifiedItems = []

    for (const item of items) {
      const product = productMap.get(item.productId)
      if (!product) {
        return NextResponse.json({ error: `Product not found: ${item.name}` }, { status: 400 })
      }
      if (product.stock < item.quantity) {
        return NextResponse.json({ error: `Insufficient stock for: ${product.name}` }, { status: 400 })
      }
      
      const actualPrice = product.discountPrice || product.price
      subtotal += actualPrice * item.quantity
      
      verifiedItems.push({
        productId: item.productId,
        name: product.name,
        price: actualPrice,
        image: product.images?.[0] || item.image,
        quantity: item.quantity,
      })
    }

    // Validate coupon if provided
    let appliedDiscount = 0
    let validCouponCode = null

    if (couponCode && typeof couponCode === "string") {
      const sanitizedCouponCode = couponCode.trim().toUpperCase().slice(0, 50)
      const coupon = await db.collection("coupons").findOne({
        code: sanitizedCouponCode,
        isActive: true,
      })

      if (coupon) {
        const now = new Date()
        const isExpired = coupon.expiresAt && new Date(coupon.expiresAt) < now
        const isMaxedOut = coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses
        const meetsMinimum = !coupon.minOrderAmount || subtotal >= coupon.minOrderAmount

        if (!isExpired && !isMaxedOut && meetsMinimum) {
          if (coupon.discountType === "percentage") {
            appliedDiscount = Math.round((subtotal * coupon.discountValue) / 100)
          } else {
            appliedDiscount = coupon.discountValue
          }
          appliedDiscount = Math.min(appliedDiscount, subtotal)
          validCouponCode = sanitizedCouponCode

          // Increment coupon usage
          await db.collection("coupons").updateOne(
            { _id: coupon._id },
            { $inc: { usedCount: 1 } }
          )
        }
      }
    }

    const deliveryFee = subtotal > 500 ? 0 : 40
    const tax = Math.round((subtotal - appliedDiscount) * 0.18)
    const total = subtotal - appliedDiscount + deliveryFee + tax

    // Update product stock
    for (const item of verifiedItems) {
      await db.collection("products").updateOne(
        { _id: new ObjectId(item.productId) },
        { 
          $inc: { stock: -item.quantity, sales: item.quantity },
          $set: { updatedAt: new Date() }
        }
      )
    }

    const order = {
      userId: auth.userId,
      items: verifiedItems,
      shippingAddress: sanitizedAddress,
      paymentMethod: validPaymentMethod,
      paymentStatus: "pending",
      orderStatus: "placed",
      subtotal,
      discount: appliedDiscount,
      couponCode: validCouponCode,
      deliveryFee,
      tax,
      total,
      expectedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("orders").insertOne(order)

    // Get user email for order confirmation
    const user = await db.collection("users").findOne({ _id: new ObjectId(auth.userId) })
    
    // Send order confirmation email (non-blocking)
    if (user?.email) {
      sendEmail({
        to: user.email,
        subject: `Order Confirmed - #${result.insertedId.toString().slice(-8).toUpperCase()}`,
        html: orderConfirmationEmail({
          orderId: result.insertedId.toString(),
          customerName: sanitizedAddress.name,
          items: verifiedItems,
          shippingAddress: sanitizedAddress,
          subtotal,
          discount: appliedDiscount,
          deliveryFee,
          tax,
          total,
          paymentMethod: validPaymentMethod,
          expectedDelivery: order.expectedDelivery,
        }),
      }).catch((err) => console.error("Order confirmation email error:", err))
    }

    return NextResponse.json({
      success: true,
      orderId: result.insertedId,
      order: { ...order, _id: result.insertedId },
    })
  } catch (error) {
    console.error("Order creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
