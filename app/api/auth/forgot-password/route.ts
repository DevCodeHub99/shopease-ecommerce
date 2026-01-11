import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { sendEmail, generateOTP } from "@/lib/email"
import { otpEmail } from "@/lib/email-templates"

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    const sanitizedEmail = email.trim().toLowerCase()
    const db = await getDatabase()

    const user = await db.collection("users").findOne({ email: sanitizedEmail })
    
    // Don't reveal if user exists or not
    if (!user) {
      // Return success anyway to prevent email enumeration
      return NextResponse.json({ success: true })
    }

    // Generate OTP
    const otp = generateOTP(6)
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Store OTP
    await db.collection("users").updateOne(
      { email: sanitizedEmail },
      {
        $set: {
          resetPasswordOtp: otp,
          resetPasswordOtpExpiry: otpExpiry,
        },
      }
    )

    // Send email
    await sendEmail({
      to: sanitizedEmail,
      subject: "Reset Your Password",
      html: otpEmail(user.name, otp, "reset your password"),
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Forgot password error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
