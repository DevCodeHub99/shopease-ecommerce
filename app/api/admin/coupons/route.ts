import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAdmin, isAuthError } from "@/lib/auth"

export async function GET() {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const coupons = await db.collection("coupons").find({}).sort({ createdAt: -1 }).toArray()

    return NextResponse.json({ coupons })
  } catch (error) {
    console.error("Admin coupons error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const body = await request.json()
    const { code, discountType, discountValue, minOrderAmount, maxUses, expiresAt } = body

    if (!code || !discountType || discountValue === undefined) {
      return NextResponse.json({ error: "Code, discount type, and value are required" }, { status: 400 })
    }

    // Validate code
    const sanitizedCode = String(code).trim().toUpperCase().slice(0, 50)
    if (sanitizedCode.length < 3) {
      return NextResponse.json({ error: "Coupon code must be at least 3 characters" }, { status: 400 })
    }

    // Validate discount type
    if (!["percentage", "fixed"].includes(discountType)) {
      return NextResponse.json({ error: "Invalid discount type" }, { status: 400 })
    }

    // Validate discount value
    const numDiscountValue = Number(discountValue)
    if (isNaN(numDiscountValue) || numDiscountValue <= 0) {
      return NextResponse.json({ error: "Discount value must be greater than 0" }, { status: 400 })
    }
    if (discountType === "percentage" && numDiscountValue > 100) {
      return NextResponse.json({ error: "Percentage discount cannot exceed 100%" }, { status: 400 })
    }

    // Validate min order amount
    const numMinOrderAmount = Number(minOrderAmount) || 0
    if (numMinOrderAmount < 0) {
      return NextResponse.json({ error: "Minimum order amount cannot be negative" }, { status: 400 })
    }

    // Validate max uses
    const numMaxUses = Number(maxUses) || 0
    if (numMaxUses < 0) {
      return NextResponse.json({ error: "Max uses cannot be negative" }, { status: 400 })
    }

    // Validate expiry date
    let expiryDate = null
    if (expiresAt) {
      expiryDate = new Date(expiresAt)
      if (isNaN(expiryDate.getTime())) {
        return NextResponse.json({ error: "Invalid expiry date" }, { status: 400 })
      }
      if (expiryDate < new Date()) {
        return NextResponse.json({ error: "Expiry date must be in the future" }, { status: 400 })
      }
    }

    const db = await getDatabase()

    const existingCoupon = await db.collection("coupons").findOne({ code: sanitizedCode })
    if (existingCoupon) {
      return NextResponse.json({ error: "Coupon code already exists" }, { status: 400 })
    }

    const coupon = {
      code: sanitizedCode,
      discountType,
      discountValue: numDiscountValue,
      minOrderAmount: numMinOrderAmount,
      maxUses: numMaxUses,
      usedCount: 0,
      expiresAt: expiryDate,
      isActive: true,
      createdAt: new Date(),
    }

    const result = await db.collection("coupons").insertOne(coupon)

    return NextResponse.json({ success: true, coupon: { ...coupon, _id: result.insertedId } })
  } catch (error) {
    console.error("Create coupon error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
