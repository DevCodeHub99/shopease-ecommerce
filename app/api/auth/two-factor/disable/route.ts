import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function POST() {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    
    await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      {
        $set: {
          twoFactorEnabled: false,
          twoFactorMethod: "none",
        },
      }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Disable 2FA error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
