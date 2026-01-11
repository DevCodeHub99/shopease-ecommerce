import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    // Require authentication to use coupons
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: "Please login to apply coupon" }, { status: auth.status })
    }

    const body = await request.json()
    const { code, subtotal } = body

    if (!code || typeof code !== "string") {
      return NextResponse.json({ error: "Coupon code is required" }, { status: 400 })
    }

    if (typeof subtotal !== "number" || subtotal < 0) {
      return NextResponse.json({ error: "Invalid subtotal" }, { status: 400 })
    }

    // Sanitize coupon code
    const sanitizedCode = code.trim().toUpperCase().slice(0, 50)

    const db = await getDatabase()
    const coupon = await db.collection("coupons").findOne({ 
      code: sanitizedCode,
      isActive: true 
    })

    if (!coupon) {
      return NextResponse.json({ error: "Invalid coupon code" }, { status: 400 })
    }

    // Check expiry
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return NextResponse.json({ error: "Coupon has expired" }, { status: 400 })
    }

    // Check max uses
    if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: "Coupon usage limit reached" }, { status: 400 })
    }

    // Check minimum order amount
    if (coupon.minOrderAmount > 0 && subtotal < coupon.minOrderAmount) {
      return NextResponse.json({ 
        error: `Minimum order amount of ₹${coupon.minOrderAmount} required` 
      }, { status: 400 })
    }

    // Calculate discount
    let discount = 0
    if (coupon.discountType === "percentage") {
      discount = Math.round((subtotal * coupon.discountValue) / 100)
    } else {
      discount = coupon.discountValue
    }

    // Cap discount at subtotal
    discount = Math.min(discount, subtotal)

    return NextResponse.json({ 
      valid: true,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount,
      }
    })
  } catch (error) {
    console.error("Validate coupon error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
