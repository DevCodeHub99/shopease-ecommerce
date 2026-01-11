import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function GET() {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const dbUser = await db.collection("users").findOne(
      { _id: new ObjectId(auth.userId) },
      { projection: { twoFactorEnabled: 1, twoFactorMethod: 1 } }
    )

    return NextResponse.json({
      enabled: dbUser?.twoFactorEnabled || false,
      method: dbUser?.twoFactorMethod || "none",
    })
  } catch (error) {
    console.error("Get 2FA settings error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
