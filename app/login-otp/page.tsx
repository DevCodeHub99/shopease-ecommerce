"use client"

import { useState, useEffect, Suspense, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { OTPInput } from "@/components/otp-input"
import { useAuth } from "@/lib/auth-context"
import { Loader2, ArrowLeft, Mail, CheckCircle, UserX, ShieldAlert } from "lucide-react"

function OTPLoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectUrl = searchParams.get("redirect") || "/"
  const { user, loading: authLoading, refreshUser } = useAuth()
  
  const [step, setStep] = useState<"email" | "otp" | "error">("email")
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [errorCode, setErrorCode] = useState("")
  const [countdown, setCountdown] = useState(0)
  
  // Track if user was already logged in when page loaded
  const wasLoggedInOnMount = useRef<boolean | null>(null)
  const [showWelcome, setShowWelcome] = useState(false)

  // Check if user was already logged in on initial load
  useEffect(() => {
    if (!authLoading && wasLoggedInOnMount.current === null) {
      wasLoggedInOnMount.current = !!user
    }
  }, [authLoading, user])

  // Redirect if already logged in (not from fresh login)
  useEffect(() => {
    if (!authLoading && user && wasLoggedInOnMount.current === true) {
      router.push(redirectUrl)
    }
  }, [user, authLoading, router, redirectUrl])

  // Redirect after welcome screen
  useEffect(() => {
    if (showWelcome && user) {
      const timer = setTimeout(() => {
        router.push(redirectUrl)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [showWelcome, user, router, redirectUrl])

  // Countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setErrorCode("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "login" }),
      })

      const data = await res.json()

      if (res.ok) {
        setStep("otp")
        setCountdown(60)
      } else {
        setError(data.error || "Failed to send OTP")
        setErrorCode(data.code || "")
        
        // Show special error screen for user not found or not verified
        if (data.code === "USER_NOT_FOUND" || data.code === "EMAIL_NOT_VERIFIED") {
          setStep("error")
        }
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
        body: JSON.stringify({ email, otp, purpose: "login" }),
      })

      const data = await res.json()

      if (res.ok) {
        await refreshUser()
        setShowWelcome(true)
      } else {
        setError(data.error || "Invalid OTP")
        if (data.error?.includes("expired") || data.error?.includes("new OTP")) {
          setStep("email")
          setOtp("")
        }
        setLoading(false)
      }
    } catch {
      setError("Something went wrong")
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    if (countdown > 0) return
    
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "login" }),
      })

      const data = await res.json()

      if (res.ok) {
        setCountdown(60)
        setOtp("")
      } else {
        setError(data.error || "Failed to resend OTP")
      }
    } catch {
      setError("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="bg-card rounded-lg border p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
      </div>
    )
  }

  // Show "already logged in" only if user was logged in when they visited the page
  if (user && wasLoggedInOnMount.current === true) {
    return (
      <div className="bg-card rounded-lg border p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p className="mt-4 text-muted-foreground">Already logged in, redirecting...</p>
      </div>
    )
  }

  // Show welcome screen after successful login
  if (showWelcome && user) {
    return (
      <div className="bg-card rounded-lg border p-8 text-center">
        <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Welcome Back!</h1>
        <p className="text-lg text-foreground">{user.name}</p>
        <p className="text-muted-foreground">{user.email}</p>
        <p className="text-sm text-muted-foreground mt-4">Redirecting you...</p>
      </div>
    )
  }

  // Error screen for user not found or not verified
  if (step === "error") {
    const isNotFound = errorCode === "USER_NOT_FOUND"
    const isNotVerified = errorCode === "EMAIL_NOT_VERIFIED"

    return (
      <div className="bg-card rounded-lg border p-8 text-center">
        <div className={`h-16 w-16 ${isNotFound ? "bg-orange-100" : "bg-yellow-100"} rounded-full flex items-center justify-center mx-auto mb-4`}>
          {isNotFound ? (
            <UserX className="h-10 w-10 text-orange-600" />
          ) : (
            <ShieldAlert className="h-10 w-10 text-yellow-600" />
          )}
        </div>
        
        {isNotFound ? (
          <>
            <h1 className="text-2xl font-bold mb-2">Account Not Found</h1>
            <p className="text-muted-foreground mb-2">
              We couldn&apos;t find an account with this email address.
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Please create an account first to use OTP login.
            </p>
            <div className="space-y-3">
              <Link href={`/register${redirectUrl !== "/" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`}>
                <Button className="w-full">Create Account</Button>
              </Link>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  setStep("email")
                  setError("")
                  setErrorCode("")
                }}
              >
                Try Different Email
              </Button>
            </div>
          </>
        ) : isNotVerified ? (
          <>
            <h1 className="text-2xl font-bold mb-2">Email Not Verified</h1>
            <p className="text-muted-foreground mb-2">
              Your email address hasn&apos;t been verified yet.
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Please verify your email first, or login with your password.
            </p>
            <div className="space-y-3">
              <Link href={`/login${redirectUrl !== "/" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`}>
                <Button className="w-full">Login with Password</Button>
              </Link>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  setStep("email")
                  setError("")
                  setErrorCode("")
                }}
              >
                Try Different Email
              </Button>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold mb-2">Something Went Wrong</h1>
            <p className="text-muted-foreground mb-6">{error}</p>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                setStep("email")
                setError("")
                setErrorCode("")
              }}
            >
              Try Again
            </Button>
          </>
        )}

        <p className="text-center text-sm text-muted-foreground mt-6">
          Need help?{" "}
          <Link href="/contact" className="text-primary hover:underline">
            Contact Support
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-lg border p-8">
      {step === "email" ? (
        <>
          <div className="text-center mb-8">
            <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold">Login with OTP</h1>
            <p className="text-muted-foreground mt-1">We&apos;ll send a verification code to your email</p>
          </div>

          <form onSubmit={handleSendOTP} className="space-y-4">
            {error && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending OTP...
                </>
              ) : (
                "Send OTP"
              )}
            </Button>
          </form>
        </>
      ) : (
        <>
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold">Enter Verification Code</h1>
            <p className="text-muted-foreground mt-1">
              We sent a 6-digit code to<br />
              <span className="font-medium text-foreground">{email}</span>
            </p>
          </div>

          <form onSubmit={handleVerifyOTP} className="space-y-6">
            {error && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md text-center">
                {error}
              </div>
            )}

            <OTPInput
              length={6}
              value={otp}
              onChange={setOtp}
              disabled={loading}
            />

            <Button type="submit" className="w-full" disabled={loading || otp.length !== 6}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Verify & Login"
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
                    onClick={handleResendOTP}
                    className="text-primary hover:underline"
                    disabled={loading}
                  >
                    Resend OTP
                  </button>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep("email")
                setOtp("")
                setError("")
              }}
              className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground w-full"
            >
              <ArrowLeft className="h-4 w-4" />
              Change email
            </button>
          </form>
        </>
      )}

      <div className="mt-6 pt-6 border-t text-center text-sm text-muted-foreground">
        <p>
          Or{" "}
          <Link href={`/login${redirectUrl !== "/" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`} className="text-primary hover:underline">
            login with password
          </Link>
        </p>
        <p className="mt-2">
          Don&apos;t have an account?{" "}
          <Link href={`/register${redirectUrl !== "/" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`} className="text-primary hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function OTPLoginPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-16">
        <div className="container mx-auto px-4 max-w-md">
          <Suspense fallback={
            <div className="bg-card rounded-lg border p-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            </div>
          }>
            <OTPLoginForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  )
}
