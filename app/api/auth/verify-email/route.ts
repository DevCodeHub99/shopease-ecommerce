import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { sendEmail, generateVerificationToken } from "@/lib/email"
import { verificationEmail } from "@/lib/email-templates"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

// Send verification email
export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne({ _id: new ObjectId(auth.userId) })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.emailVerified) {
      return NextResponse.json({ error: "Email is already verified" }, { status: 400 })
    }

    // Generate verification token
    const token = generateVerificationToken()
    const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours

    // Store token
    await db.collection("users").updateOne(
      { _id: user._id },
      {
        $set: {
          emailVerificationToken: token,
          emailVerificationExpiry: tokenExpiry,
        },
      }
    )

    // Send verification email
    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/verify-email?token=${token}`
    
    const emailSent = await sendEmail({
      to: user.email,
      subject: "Verify your ShopEase email address",
      html: verificationEmail(user.name, verificationUrl),
    })

    if (!emailSent) {
      return NextResponse.json({ error: "Failed to send verification email" }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Verification email sent" })
  } catch (error) {
    console.error("Send verification email error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Verify email with token
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get("token")

    if (!token) {
      return NextResponse.json({ error: "Verification token is required" }, { status: 400 })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne({
      emailVerificationToken: token,
    })

    if (!user) {
      return NextResponse.json({ error: "Invalid verification token" }, { status: 400 })
    }

    // Check if token is expired
    if (user.emailVerificationExpiry && new Date() > new Date(user.emailVerificationExpiry)) {
      return NextResponse.json({ error: "Verification token has expired" }, { status: 400 })
    }

    // Mark email as verified
    await db.collection("users").updateOne(
      { _id: user._id },
      {
        $set: {
          emailVerified: true,
          emailVerifiedAt: new Date(),
        },
        $unset: {
          emailVerificationToken: "",
          emailVerificationExpiry: "",
        },
      }
    )

    return NextResponse.json({ success: true, message: "Email verified successfully" })
  } catch (error) {
    console.error("Verify email error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
