import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import bcrypt from "bcryptjs"
import { SignJWT } from "jose"
import { cookies } from "next/headers"
import { logLoginActivity } from "@/app/api/auth/login-activity/route"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key")

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Input validation
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }

    const sanitizedEmail = email.trim().toLowerCase()

    if (!EMAIL_REGEX.test(sanitizedEmail)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
    }

    if (sanitizedEmail.length > 255) {
      return NextResponse.json({ error: "Email too long" }, { status: 400 })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne({ email: sanitizedEmail })

    // Use same error message for both cases to prevent user enumeration
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Check if account is deleted
    if (user.isDeleted) {
      return NextResponse.json({ 
        error: "This account has been deleted. Please contact support if you believe this is an error.",
        code: "ACCOUNT_DELETED"
      }, { status: 403 })
    }

    const isValid = await bcrypt.compare(password, user.password)

    if (!isValid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Block admin users from using this route
    if (user.role === "admin") {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Check account status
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

    // Log login activity
    await logLoginActivity(user._id.toString(), request, token)

    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({ user: userWithoutPassword })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
