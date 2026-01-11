// Base email template wrapper
export function baseTemplate(content: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ShopEase</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .card { background: #ffffff; border-radius: 8px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 24px; }
    .logo { font-size: 24px; font-weight: bold; color: #000; }
    .content { margin-bottom: 24px; }
    .button { display: inline-block; background: #000; color: #fff !important; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 500; }
    .otp-code { font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 24px 0; }
    .footer { text-align: center; color: #666; font-size: 12px; margin-top: 24px; padding-top: 24px; border-top: 1px solid #eee; }
    .order-item { display: flex; padding: 12px 0; border-bottom: 1px solid #eee; }
    .order-summary { background: #f9f9f9; padding: 16px; border-radius: 8px; margin-top: 16px; }
    .text-muted { color: #666; }
    .text-right { text-align: right; }
    .mb-2 { margin-bottom: 8px; }
    .mb-4 { margin-bottom: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <div class="logo">ShopEase</div>
      </div>
      ${content}
      <div class="footer">
        <p>© ${new Date().getFullYear()} ShopEase. All rights reserved.</p>
        <p>If you didn't request this email, please ignore it.</p>
      </div>
    </div>
  </div>
</body>
</html>
`
}

// Welcome email template
export function welcomeEmail(name: string): string {
  return baseTemplate(`
    <div class="content">
      <h2>Welcome to ShopEase, ${name}! 🎉</h2>
      <p>Thank you for creating an account with us. We're excited to have you on board!</p>
      <p>You can now:</p>
      <ul>
        <li>Browse our amazing collection of products</li>
        <li>Save items to your wishlist</li>
        <li>Track your orders easily</li>
        <li>Enjoy exclusive member discounts</li>
      </ul>
      <p style="text-align: center; margin-top: 24px;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/products" class="button">Start Shopping</a>
      </p>
    </div>
  `)
}

// Email verification template
export function verificationEmail(name: string, verificationUrl: string): string {
  return baseTemplate(`
    <div class="content">
      <h2>Verify Your Email Address</h2>
      <p>Hi ${name},</p>
      <p>Please click the button below to verify your email address and activate your account.</p>
      <p style="text-align: center; margin: 32px 0;">
        <a href="${verificationUrl}" class="button">Verify Email</a>
      </p>
      <p class="text-muted" style="font-size: 14px;">
        If the button doesn't work, copy and paste this link into your browser:<br>
        <a href="${verificationUrl}">${verificationUrl}</a>
      </p>
      <p class="text-muted" style="font-size: 14px;">This link will expire in 24 hours.</p>
    </div>
  `)
}

// OTP email template
export function otpEmail(name: string, otp: string, purpose: string = "login"): string {
  const purposeText = purpose === "login" ? "log in to your account" : "verify your action"
  
  return baseTemplate(`
    <div class="content">
      <h2>Your Verification Code</h2>
      <p>Hi ${name},</p>
      <p>Use the following code to ${purposeText}:</p>
      <div class="otp-code">${otp}</div>
      <p class="text-muted" style="text-align: center; font-size: 14px;">
        This code will expire in 10 minutes.<br>
        Do not share this code with anyone.
      </p>
    </div>
  `)
}

// Password reset email template
export function passwordResetEmail(name: string, resetUrl: string): string {
  return baseTemplate(`
    <div class="content">
      <h2>Reset Your Password</h2>
      <p>Hi ${name},</p>
      <p>We received a request to reset your password. Click the button below to create a new password.</p>
      <p style="text-align: center; margin: 32px 0;">
        <a href="${resetUrl}" class="button">Reset Password</a>
      </p>
      <p class="text-muted" style="font-size: 14px;">
        If you didn't request this, you can safely ignore this email. Your password will remain unchanged.
      </p>
      <p class="text-muted" style="font-size: 14px;">This link will expire in 1 hour.</p>
    </div>
  `)
}

// Two-factor authentication setup template
export function twoFactorSetupTemplate(name: string, otp: string): string {
  return baseTemplate(`
    <div class="content">
      <h2>Enable Two-Factor Authentication</h2>
      <p>Hi ${name},</p>
      <p>You're setting up two-factor authentication for your account. Use the code below to complete the setup:</p>
      <div class="otp-code">${otp}</div>
      <p class="text-muted" style="text-align: center; font-size: 14px;">
        This code will expire in 10 minutes.<br>
        If you didn't request this, please secure your account immediately.
      </p>
    </div>
  `)
}

// Two-factor login verification template
export function twoFactorLoginTemplate(name: string, otp: string): string {
  return baseTemplate(`
    <div class="content">
      <h2>Login Verification Code</h2>
      <p>Hi ${name},</p>
      <p>A sign-in attempt requires additional verification. Use the code below to complete your login:</p>
      <div class="otp-code">${otp}</div>
      <p class="text-muted" style="text-align: center; font-size: 14px;">
        This code will expire in 10 minutes.<br>
        If you didn't try to sign in, please change your password immediately.
      </p>
    </div>
  `)
}
