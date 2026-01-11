import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const { email, otp, password } = await request.json()

    if (!email || !otp || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 })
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

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Update password and clear OTP
    await db.collection("users").updateOne(
      { email: sanitizedEmail },
      {
        $set: {
          password: hashedPassword,
          updatedAt: new Date(),
        },
        $unset: {
          resetPasswordOtp: "",
          resetPasswordOtpExpiry: "",
        },
      }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Reset password error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
