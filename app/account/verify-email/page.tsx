"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { OTPInput } from "@/components/otp-input"
import { useAuth } from "@/lib/auth-context"
import { ArrowLeft, Mail, CheckCircle, Loader2 } from "lucide-react"

export default function VerifyEmailPage() {
  const router = useRouter()
  const { user, loading: authLoading, refreshUser } = useAuth()
  
  const [step, setStep] = useState<"send" | "verify" | "success">("send")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/account/verify-email")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (!authLoading && user?.emailVerified) {
      router.push("/account/profile")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleSendOTP = async () => {
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user?.email, purpose: "email-verification" }),
      })

      const data = await res.json()

      if (res.ok) {
        setStep("verify")
        setCountdown(60)
      } else {
        setError(data.error || "Failed to send verification code")
      }
    } catch {
      setError("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit code")
      return
    }

    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user?.email, otp, purpose: "email-verification" }),
      })

      const data = await res.json()

      if (res.ok) {
        await refreshUser()
        setStep("success")
      } else {
        setError(data.error || "Invalid code")
      }
    } catch {
      setError("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-16">
          <div className="container mx-auto px-4 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-md">
          <Link 
            href="/account/profile" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Profile
          </Link>

          <div className="bg-card rounded-lg border p-8">
            {step === "success" ? (
              <div className="text-center">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-10 w-10 text-green-600" />
                </div>
                <h1 className="text-2xl font-bold mb-2">Email Verified!</h1>
                <p className="text-muted-foreground mb-6">
                  Your email has been verified successfully. You can now use OTP login.
                </p>
                <Link href="/account/profile">
                  <Button>Back to Profile</Button>
                </Link>
              </div>
            ) : step === "verify" ? (
              <>
                <div className="text-center mb-8">
                  <h1 className="text-2xl font-bold">Enter Verification Code</h1>
                  <p className="text-muted-foreground mt-1">
                    We sent a 6-digit code to<br />
                    <span className="font-medium text-foreground">{user.email}</span>
                  </p>
                </div>

                <form onSubmit={handleVerifyOTP} className="space-y-6">
                  {error && (
                    <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md text-center">
                      {error}
                    </div>
                  )}

                  <OTPInput length={6} value={otp} onChange={setOtp} disabled={loading} />

                  <Button type="submit" className="w-full" disabled={loading || otp.length !== 6}>
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify Email"
                    )}
                  </Button>

                  <div className="text-center text-sm">
                    <p className="text-muted-foreground">
                      Didn&apos;t receive the code?{" "}
                      {countdown > 0 ? (
                        <span>Resend in {countdown}s</span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSendOTP}
                          className="text-primary hover:underline"
                          disabled={loading}
                        >
                          Resend Code
                        </button>
                      )}
                    </p>
                  </div>
                </form>
              </>
            ) : (
              <div className="text-center">
                <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <h1 className="text-2xl font-bold mb-2">Verify Your Email</h1>
                <p className="text-muted-foreground mb-6">
                  We&apos;ll send a verification code to<br />
                  <span className="font-medium text-foreground">{user.email}</span>
                </p>

                {error && (
                  <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md mb-4">
                    {error}
                  </div>
                )}

                <Button onClick={handleSendOTP} disabled={loading} className="w-full">
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Verification Code"
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
