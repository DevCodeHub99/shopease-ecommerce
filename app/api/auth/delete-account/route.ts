import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"
import bcrypt from "bcryptjs"
import { cookies } from "next/headers"

export async function DELETE(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { password, reason } = await request.json()

    if (!password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 })
    }

    const db = await getDatabase()
    
    // Verify password
    const dbUser = await db.collection("users").findOne({ _id: new ObjectId(auth.userId) })
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const isValid = await bcrypt.compare(password, dbUser.password)
    if (!isValid) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 400 })
    }

    // Soft delete - mark user as deleted instead of removing
    await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      { 
        $set: { 
          isDeleted: true,
          deletedAt: new Date(),
          deletionReason: reason || "User requested deletion",
          deletionType: "self", // self = user deleted, admin = admin deleted
          // Keep original data for admin reference
          accountStatus: "deleted",
          // Invalidate sessions
          sessionInvalidatedAt: new Date(),
        } 
      }
    )

    // Add email to blocked list to prevent re-registration
    await db.collection("blockedEmails").updateOne(
      { email: dbUser.email.toLowerCase() },
      { 
        $set: { 
          email: dbUser.email.toLowerCase(),
          reason: "Account self-deleted",
          originalUserId: auth.userId,
          originalUserName: dbUser.name,
          blockedAt: new Date(),
          blockedBy: "self",
        }
      },
      { upsert: true }
    )

    // Clear login activity but keep a record
    await db.collection("loginActivity").updateMany(
      { userId: auth.userId },
      { $set: { accountDeleted: true } }
    )

    // Clear auth cookie
    const cookieStore = await cookies()
    cookieStore.set("auth-token", "", { maxAge: 0, path: "/" })

    return NextResponse.json({ success: true, message: "Account deleted successfully" })
  } catch (error) {
    console.error("Delete account error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
