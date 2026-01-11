import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { getDatabase } from "@/lib/mongodb"
import { verifyAdmin, isAuthError } from "@/lib/auth"

export async function POST(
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
    
    // Get the user
    const user = await db.collection("users").findOne({ _id: new ObjectId(id) })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (!user.isDeleted) {
      return NextResponse.json({ error: "User is not deleted" }, { status: 400 })
    }

    // Restore the user
    await db.collection("users").updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          isDeleted: false,
          accountStatus: "active",
          restoredAt: new Date(),
          restoredBy: "admin",
          updatedAt: new Date(),
        },
        $unset: {
          deletedAt: "",
          deletionReason: "",
          deletionType: "",
        }
      }
    )

    // Remove from blocked emails list
    await db.collection("blockedEmails").deleteOne({ 
      email: user.email.toLowerCase() 
    })

    return NextResponse.json({ success: true, message: "User restored successfully" })
  } catch (error) {
    console.error("Restore user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
