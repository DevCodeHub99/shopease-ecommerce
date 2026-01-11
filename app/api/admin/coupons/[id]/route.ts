import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAdmin, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params
    
    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid coupon ID" }, { status: 400 })
    }

    const body = await request.json()
    const db = await getDatabase()

    const updateData: Record<string, unknown> = {}

    // Validate and sanitize fields
    if (body.discountType !== undefined) {
      if (!["percentage", "fixed"].includes(body.discountType)) {
        return NextResponse.json({ error: "Invalid discount type" }, { status: 400 })
      }
      updateData.discountType = body.discountType
    }

    if (body.discountValue !== undefined) {
      const numValue = Number(body.discountValue)
      if (isNaN(numValue) || numValue <= 0) {
        return NextResponse.json({ error: "Discount value must be greater than 0" }, { status: 400 })
      }
      if (body.discountType === "percentage" && numValue > 100) {
        return NextResponse.json({ error: "Percentage discount cannot exceed 100%" }, { status: 400 })
      }
      updateData.discountValue = numValue
    }

    if (body.minOrderAmount !== undefined) {
      const numValue = Number(body.minOrderAmount)
      if (isNaN(numValue) || numValue < 0) {
        return NextResponse.json({ error: "Invalid minimum order amount" }, { status: 400 })
      }
      updateData.minOrderAmount = numValue
    }

    if (body.maxUses !== undefined) {
      const numValue = Number(body.maxUses)
      if (isNaN(numValue) || numValue < 0) {
        return NextResponse.json({ error: "Invalid max uses" }, { status: 400 })
      }
      updateData.maxUses = numValue
    }

    if (body.expiresAt !== undefined) {
      if (body.expiresAt === null) {
        updateData.expiresAt = null
      } else {
        const expiryDate = new Date(body.expiresAt)
        if (isNaN(expiryDate.getTime())) {
          return NextResponse.json({ error: "Invalid expiry date" }, { status: 400 })
        }
        updateData.expiresAt = expiryDate
      }
    }

    if (body.isActive !== undefined) {
      updateData.isActive = Boolean(body.isActive)
    }

    const result = await db.collection("coupons").updateOne({ _id: new ObjectId(id) }, { $set: updateData })

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update coupon error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params
    
    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid coupon ID" }, { status: 400 })
    }

    const db = await getDatabase()
    const result = await db.collection("coupons").deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete coupon error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
