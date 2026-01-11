import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params
    const db = await getDatabase()
    
    // Remove default from all addresses
    await db.collection("addresses").updateMany(
      { userId: auth.userId },
      { $set: { isDefault: false } }
    )

    // Set new default
    await db.collection("addresses").updateOne(
      { _id: new ObjectId(id), userId: auth.userId },
      { $set: { isDefault: true } }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Set default address error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
