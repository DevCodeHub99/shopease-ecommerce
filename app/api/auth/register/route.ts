import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import bcrypt from "bcryptjs"
import { SignJWT } from "jose"
import { cookies } from "next/headers"
import { sendEmail, generateOTP } from "@/lib/email"
import { otpEmail } from "@/lib/email-templates"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key")

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password } = body

    // Input validation
    if (!name || !email || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }

    const sanitizedName = name.trim()
    const sanitizedEmail = email.trim().toLowerCase()

    if (sanitizedName.length < 2 || sanitizedName.length > 100) {
      return NextResponse.json({ error: "Name must be between 2 and 100 characters" }, { status: 400 })
    }

    if (!EMAIL_REGEX.test(sanitizedEmail)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
    }

    if (sanitizedEmail.length > 255) {
      return NextResponse.json({ error: "Email too long" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 })
    }

    if (password.length > 128) {
      return NextResponse.json({ error: "Password too long" }, { status: 400 })
    }

    const db = await getDatabase()

    // Check if email is blocked (from deleted accounts)
    const blockedEmail = await db.collection("blockedEmails").findOne({ 
      email: sanitizedEmail 
    })
    
    if (blockedEmail) {
      return NextResponse.json({ 
        error: "This email cannot be used for registration. Please contact support if you believe this is an error.",
        code: "EMAIL_BLOCKED"
      }, { status: 400 })
    }

    // Check if user exists (including soft-deleted users)
    const existingUser = await db.collection("users").findOne({ email: sanitizedEmail })

    if (existingUser) {
      if (existingUser.isDeleted) {
        return NextResponse.json({ 
          error: "This email was previously associated with a deleted account. Please contact support.",
          code: "ACCOUNT_DELETED"
        }, { status: 400 })
      }
      return NextResponse.json({ error: "Email already exists" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const result = await db.collection("users").insertOne({
      name: sanitizedName,
      email: sanitizedEmail,
      password: hashedPassword,
      role: "user",
      addresses: [],
      wishlist: [],
      emailVerified: false,
      createdAt: new Date(),
    })

    // Generate verification OTP
    const otp = generateOTP(6)
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

    // Store OTP in database
    await db.collection("otps").updateOne(
      { email: sanitizedEmail, purpose: "email-verification" },
      {
        $set: {
          otp,
          purpose: "email-verification",
          expiresAt: otpExpiry,
          attempts: 0,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    )

    // Send verification OTP email
    sendEmail({
      to: sanitizedEmail,
      subject: `Verify Your ShopEase Account - Code: ${otp}`,
      html: otpEmail(sanitizedName, otp, "email-verification"),
    }).catch((err) => console.error("Verification email error:", err))

    const token = await new SignJWT({ userId: result.insertedId.toString(), role: "user" })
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

    return NextResponse.json({
      user: { 
        _id: result.insertedId, 
        name: sanitizedName, 
        email: sanitizedEmail, 
        role: "user", 
        emailVerified: false,
        addresses: [] 
      },
      requiresVerification: true,
    })
  } catch (error) {
    console.error("Register error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
