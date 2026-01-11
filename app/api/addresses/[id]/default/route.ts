import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function PUT(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params

    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid address ID" }, { status: 400 })
    }

    const db = await getDatabase()

    // First, unset all defaults
    await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      { $set: { "addresses.$[].isDefault": false } }
    )

    // Then set the new default
    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId), "addresses._id": new ObjectId(id) },
      { $set: { "addresses.$.isDefault": true } }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Set default address error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
