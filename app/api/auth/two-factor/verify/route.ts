import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { otp } = await request.json()

    if (!otp) {
      return NextResponse.json({ error: "Verification code is required" }, { status: 400 })
    }

    const db = await getDatabase()
    const dbUser = await db.collection("users").findOne({ _id: new ObjectId(auth.userId) })
    
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Verify OTP
    if (dbUser.twoFactorSetupOtp !== otp) {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 400 })
    }

    if (new Date() > new Date(dbUser.twoFactorSetupOtpExpiry)) {
      return NextResponse.json({ error: "Verification code expired" }, { status: 400 })
    }

    // Enable 2FA
    await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      {
        $set: {
          twoFactorEnabled: true,
          twoFactorMethod: "email",
        },
        $unset: {
          twoFactorSetupOtp: "",
          twoFactorSetupOtpExpiry: "",
        },
      }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Verify 2FA error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
