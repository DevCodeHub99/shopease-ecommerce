import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { getDatabase } from "@/lib/mongodb"
import { verifyAdmin, isAuthError } from "@/lib/auth"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(id) },
      { projection: { password: 0 } }
    )

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get order count for this user
    const orderCount = await db.collection("orders").countDocuments({ userId: id })

    return NextResponse.json({ user: { ...user, orderCount } })
  } catch (error) {
    console.error("Get user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    const body = await request.json()
    const db = await getDatabase()
    const allowedUpdates: Record<string, unknown> = {}

    // Only allow specific fields to be updated by admin
    if (typeof body.emailVerified === "boolean") {
      allowedUpdates.emailVerified = body.emailVerified
    }

    // Account status: active, suspended, blocked
    const validStatuses = ["active", "suspended", "blocked"]
    if (body.accountStatus && validStatuses.includes(body.accountStatus)) {
      allowedUpdates.accountStatus = body.accountStatus
      allowedUpdates.statusChangedAt = new Date()
      if (body.statusReason) {
        allowedUpdates.statusReason = body.statusReason
      }
    }

    // Soft delete by admin
    if (body.isDeleted === true) {
      allowedUpdates.isDeleted = true
      allowedUpdates.deletedAt = new Date()
      allowedUpdates.deletionType = body.deletionType || "admin"
      allowedUpdates.deletionReason = body.deletionReason || "Deleted by admin"
      allowedUpdates.accountStatus = "deleted"
      
      // Also block the email
      const user = await db.collection("users").findOne({ _id: new ObjectId(id) })
      if (user) {
        await db.collection("blockedEmails").updateOne(
          { email: user.email.toLowerCase() },
          { 
            $set: { 
              email: user.email.toLowerCase(),
              reason: body.deletionReason || "Account deleted by admin",
              originalUserId: id,
              originalUserName: user.name,
              blockedAt: new Date(),
              blockedBy: "admin",
            }
          },
          { upsert: true }
        )
      }
    }

    if (Object.keys(allowedUpdates).length === 0) {
      return NextResponse.json({ error: "No valid updates provided" }, { status: 400 })
    }

    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...allowedUpdates, updatedAt: new Date() } }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
