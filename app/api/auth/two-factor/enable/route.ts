import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"
import { sendEmail, generateOTP } from "@/lib/email"
import { twoFactorSetupTemplate } from "@/lib/email-templates"

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const dbUser = await db.collection("users").findOne({ _id: new ObjectId(auth.userId) })
    
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Generate OTP
    const otp = generateOTP(6)
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Store OTP
    await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      {
        $set: {
          twoFactorSetupOtp: otp,
          twoFactorSetupOtpExpiry: otpExpiry,
        },
      }
    )

    // Send email
    await sendEmail({
      to: dbUser.email,
      subject: "Enable Two-Factor Authentication",
      html: twoFactorSetupTemplate(dbUser.name, otp),
    })

    return NextResponse.json({ success: true, message: "Verification code sent" })
  } catch (error) {
    console.error("Enable 2FA error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
