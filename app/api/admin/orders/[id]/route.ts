import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAdmin, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"
import { sendEmail } from "@/lib/email"
import { orderStatusEmail } from "@/lib/email-templates-orders"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params
    const body = await request.json()

    const db = await getDatabase()

    // Get order before update to check status change
    const existingOrder = await db.collection("orders").findOne({ _id: new ObjectId(id) })
    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    }

    if (body.orderStatus) {
      updateData.orderStatus = body.orderStatus
    }
    if (body.paymentStatus) {
      updateData.paymentStatus = body.paymentStatus
    }
    if (body.trackingNumber) {
      updateData.trackingNumber = body.trackingNumber
    }

    const result = await db.collection("orders").updateOne({ _id: new ObjectId(id) }, { $set: updateData })

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    // Send status update email if order status changed
    if (body.orderStatus && body.orderStatus !== existingOrder.orderStatus) {
      // Get user email
      if (existingOrder.userId) {
        const user = await db.collection("users").findOne({ _id: new ObjectId(existingOrder.userId) })
        if (user?.email) {
          sendEmail({
            to: user.email,
            subject: `Order Update - #${id.slice(-8).toUpperCase()} - ${body.orderStatus.charAt(0).toUpperCase() + body.orderStatus.slice(1)}`,
            html: orderStatusEmail(
              existingOrder.shippingAddress?.name || user.name,
              id,
              body.orderStatus,
              body.trackingNumber || existingOrder.trackingNumber
            ),
          }).catch((err) => console.error("Order status email error:", err))
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update order error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
