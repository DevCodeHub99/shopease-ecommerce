import nodemailer from "nodemailer"

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

// Create transporter based on environment variables
function createTransporter() {
  const provider = process.env.EMAIL_PROVIDER || "smtp"

  // Gmail configuration
  if (provider === "gmail") {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })
  }

  // SendGrid configuration
  if (provider === "sendgrid") {
    return nodemailer.createTransport({
      host: "smtp.sendgrid.net",
      port: 587,
      secure: false,
      auth: {
        user: "apikey",
        pass: process.env.SENDGRID_API_KEY,
      },
    })
  }

  // Default SMTP configuration (Hostinger, etc.)
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  })
}

// Get transporter instance (singleton pattern)
let transporter: nodemailer.Transporter | null = null

function getTransporter() {
  if (!transporter) {
    transporter = createTransporter()
  }
  return transporter
}

// Verify SMTP connection
export async function verifyEmailConnection(): Promise<{ success: boolean; error?: string }> {
  try {
    const transport = getTransporter()
    await transport.verify()
    return { success: true }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error"
    return { success: false, error: errorMessage }
  }
}

// Send email function
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    const transport = getTransporter()
    const fromAddress = `"${process.env.EMAIL_FROM_NAME || "ShopEase"}" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`
    
    await transport.sendMail({
      from: fromAddress,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]*>/g, ""),
    })

    console.log(`[EMAIL] ✅ Sent to ${options.to}`)
    return true
  } catch (error) {
    console.error(`[EMAIL] ❌ Failed to send to ${options.to}:`, error instanceof Error ? error.message : error)
    return false
  }
}

// Generate OTP
export function generateOTP(length: number = 6): string {
  const digits = "0123456789"
  let otp = ""
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)]
  }
  return otp
}

// Generate verification token
export function generateVerificationToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  let token = ""
  for (let i = 0; i < 64; i++) {
    token += chars[Math.floor(Math.random() * chars.length)]
  }
  return token
}
