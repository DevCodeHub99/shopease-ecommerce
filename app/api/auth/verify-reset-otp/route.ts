import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json()

    if (!email || !otp) {
      return NextResponse.json({ error: "Email and OTP are required" }, { status: 400 })
    }

    const sanitizedEmail = email.trim().toLowerCase()
    const db = await getDatabase()

    const user = await db.collection("users").findOne({ email: sanitizedEmail })
    
    if (!user) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }

    if (user.resetPasswordOtp !== otp) {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 400 })
    }

    if (new Date() > new Date(user.resetPasswordOtpExpiry)) {
      return NextResponse.json({ error: "Verification code expired" }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Verify reset OTP error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
