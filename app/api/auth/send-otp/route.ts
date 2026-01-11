import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { sendEmail, generateOTP } from "@/lib/email"
import { otpEmail } from "@/lib/email-templates"

// Rate limiting: max 3 OTP requests per email per 10 minutes
const otpRateLimit = new Map<string, { count: number; resetAt: number }>()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, purpose = "login" } = body

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    const sanitizedEmail = email.trim().toLowerCase()

    // Rate limiting check
    const now = Date.now()
    const rateKey = `${sanitizedEmail}:${purpose}`
    const rateData = otpRateLimit.get(rateKey)

    if (rateData) {
      if (now < rateData.resetAt) {
        if (rateData.count >= 3) {
          const waitMinutes = Math.ceil((rateData.resetAt - now) / 60000)
          return NextResponse.json(
            { error: `Too many requests. Please try again in ${waitMinutes} minutes.` },
            { status: 429 }
          )
        }
        rateData.count++
      } else {
        otpRateLimit.set(rateKey, { count: 1, resetAt: now + 10 * 60 * 1000 })
      }
    } else {
      otpRateLimit.set(rateKey, { count: 1, resetAt: now + 10 * 60 * 1000 })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne({ email: sanitizedEmail })

    // For login purpose, check if user exists and is verified
    if (purpose === "login") {
      if (!user) {
        return NextResponse.json({ 
          error: "No account found with this email. Please register first.",
          code: "USER_NOT_FOUND"
        }, { status: 404 })
      }

      if (!user.emailVerified) {
        return NextResponse.json({ 
          error: "Please verify your email first. Check your inbox for the verification code.",
          code: "EMAIL_NOT_VERIFIED"
        }, { status: 403 })
      }
    }

    // For email verification, user must exist but not be verified
    if (purpose === "email-verification") {
      if (!user) {
        return NextResponse.json({ 
          error: "No account found with this email.",
          code: "USER_NOT_FOUND"
        }, { status: 404 })
      }

      if (user.emailVerified) {
        return NextResponse.json({ 
          error: "Email is already verified.",
          code: "ALREADY_VERIFIED"
        }, { status: 400 })
      }
    }

    if (!user) {
      // For other purposes, don't reveal if user exists
      return NextResponse.json({ success: true, message: "If the email exists, an OTP has been sent." })
    }

    // Generate OTP
    const otp = generateOTP(6)
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Store OTP in database
    await db.collection("otps").updateOne(
      { email: sanitizedEmail, purpose },
      {
        $set: {
          otp,
          purpose,
          expiresAt: otpExpiry,
          attempts: 0,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    )

    // Send OTP email
    const emailSent = await sendEmail({
      to: sanitizedEmail,
      subject: `Your ShopEase Verification Code: ${otp}`,
      html: otpEmail(user.name, otp, purpose),
    })

    if (!emailSent) {
      return NextResponse.json({ error: "Failed to send OTP. Please try again." }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "OTP sent successfully" })
  } catch (error) {
    console.error("Send OTP error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
