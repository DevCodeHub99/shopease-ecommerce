import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { SignJWT } from "jose"
import { cookies } from "next/headers"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key")

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, otp, purpose = "login" } = body

    if (!email || !otp) {
      return NextResponse.json({ error: "Email and OTP are required" }, { status: 400 })
    }

    const sanitizedEmail = email.trim().toLowerCase()
    const sanitizedOtp = String(otp).trim()

    const db = await getDatabase()

    // Find OTP record
    const otpRecord = await db.collection("otps").findOne({
      email: sanitizedEmail,
      purpose,
    })

    if (!otpRecord) {
      return NextResponse.json({ error: "No OTP found. Please request a new one." }, { status: 400 })
    }

    // Check if OTP is expired
    if (new Date() > new Date(otpRecord.expiresAt)) {
      await db.collection("otps").deleteOne({ _id: otpRecord._id })
      return NextResponse.json({ error: "OTP has expired. Please request a new one." }, { status: 400 })
    }

    // Check attempts (max 5)
    if (otpRecord.attempts >= 5) {
      await db.collection("otps").deleteOne({ _id: otpRecord._id })
      return NextResponse.json({ error: "Too many failed attempts. Please request a new OTP." }, { status: 400 })
    }

    // Verify OTP
    if (otpRecord.otp !== sanitizedOtp) {
      await db.collection("otps").updateOne(
        { _id: otpRecord._id },
        { $inc: { attempts: 1 } }
      )
      const remainingAttempts = 5 - otpRecord.attempts - 1
      return NextResponse.json(
        { error: `Invalid OTP. ${remainingAttempts} attempts remaining.` },
        { status: 400 }
      )
    }

    // OTP is valid - delete it
    await db.collection("otps").deleteOne({ _id: otpRecord._id })

    // Get user
    const user = await db.collection("users").findOne({ email: sanitizedEmail })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Check account status for login purpose
    if (purpose === "login") {
      if (user.accountStatus === "blocked") {
        return NextResponse.json({ 
          error: "Your account has been permanently blocked. Please contact support for assistance.",
          code: "ACCOUNT_BLOCKED"
        }, { status: 403 })
      }

      if (user.accountStatus === "suspended") {
        return NextResponse.json({ 
          error: "Your account has been temporarily suspended. Please contact support for assistance.",
          code: "ACCOUNT_SUSPENDED"
        }, { status: 403 })
      }
    }

    // Handle different purposes
    if (purpose === "login") {
      // Create JWT token and log user in
      const token = await new SignJWT({ userId: user._id.toString(), role: user.role })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(JWT_SECRET)

      const cookieStore = await cookies()
      cookieStore.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
      })

      const { password: _, ...userWithoutPassword } = user

      return NextResponse.json({
        success: true,
        message: "Login successful",
        user: userWithoutPassword,
      })
    }

    if (purpose === "email-verification") {
      // Mark email as verified
      await db.collection("users").updateOne(
        { _id: user._id },
        { $set: { emailVerified: true, emailVerifiedAt: new Date() } }
      )

      return NextResponse.json({
        success: true,
        message: "Email verified successfully",
      })
    }

    if (purpose === "password-reset") {
      // Generate a temporary token for password reset
      const resetToken = crypto.randomUUID()
      const resetExpiry = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes

      await db.collection("users").updateOne(
        { _id: user._id },
        { $set: { passwordResetToken: resetToken, passwordResetExpiry: resetExpiry } }
      )

      return NextResponse.json({
        success: true,
        message: "OTP verified. You can now reset your password.",
        resetToken,
      })
    }

    return NextResponse.json({ success: true, message: "OTP verified successfully" })
  } catch (error) {
    console.error("Verify OTP error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
