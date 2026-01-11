import { type NextRequest, NextResponse } from "next/server"
import { verifyAdmin, isAuthError } from "@/lib/auth"
import { sendEmail, verifyEmailConnection } from "@/lib/email"

// GET - Test email connection (admin only)
export async function GET() {
  const auth = await verifyAdmin()
  if (isAuthError(auth)) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  const result = await verifyEmailConnection()
  
  if (!result.success) {
    return NextResponse.json({
      success: false,
      error: result.error,
      hint: "Check your SMTP credentials in .env.local",
    }, { status: 500 })
  }
  
  return NextResponse.json({
    success: true,
    message: "SMTP connection verified! Email is ready to send.",
  })
}

// POST - Send test email (admin only)
export async function POST(request: NextRequest) {
  const auth = await verifyAdmin()
  if (isAuthError(auth)) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await request.json()
    const { email } = body
    
    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email address required" }, { status: 400 })
    }
    
    const sent = await sendEmail({
      to: email.trim(),
      subject: "ShopEase Test Email",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">Test Email Successful! 🎉</h1>
          <p>If you're reading this, your email configuration is working correctly.</p>
          <p style="color: #666; font-size: 14px;">Sent at: ${new Date().toISOString()}</p>
        </div>
      `,
    })
    
    if (sent) {
      return NextResponse.json({ success: true, message: `Test email sent to ${email}` })
    } else {
      return NextResponse.json({ success: false, error: "Failed to send email. Check server logs." }, { status: 500 })
    }
  } catch (error) {
    console.error("Test email error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
