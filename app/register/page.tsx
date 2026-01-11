"use client"

import type React from "react"

import { useState, Suspense, useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { OTPInput } from "@/components/otp-input"
import { useAuth } from "@/lib/auth-context"
import { Loader2, PartyPopper, Mail, CheckCircle } from "lucide-react"

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectUrl = searchParams.get("redirect") || "/"
  const { user, loading: authLoading, refreshUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" })
  
  // Track registration and verification flow
  const wasLoggedInOnMount = useRef<boolean | null>(null)
  const [step, setStep] = useState<"register" | "verify" | "success">("register")
  const [otp, setOtp] = useState("")
  const [countdown, setCountdown] = useState(0)
  const [registeredEmail, setRegisteredEmail] = useState("")
  const [registeredName, setRegisteredName] = useState("")

  // Check if user was already logged in on initial load
  useEffect(() => {
    if (!authLoading && wasLoggedInOnMount.current === null) {
      wasLoggedInOnMount.current = !!user
    }
  }, [authLoading, user])

  // Redirect if already logged in with verified email
  useEffect(() => {
    if (!authLoading && user && wasLoggedInOnMount.current === true && user.emailVerified) {
      router.push(redirectUrl)
    }
  }, [user, authLoading, router, redirectUrl])

  // Countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  // Redirect after success
  useEffect(() => {
    if (step === "success") {
      const timer = setTimeout(() => {
        router.push(redirectUrl)
      }, 2500)
      return () => clearTimeout(timer)
    }
  }, [step, router, redirectUrl])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      })

      const data = await res.json()

      if (res.ok) {
        setRegisteredEmail(form.email)
        setRegisteredName(form.name)
        setStep("verify")
        setCountdown(60)
        await refreshUser()
      } else {
        setError(data.error || "Registration failed")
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
        body: JSON.stringify({ email: registeredEmail, otp, purpose: "email-verification" }),
      })

      const data = await res.json()

      if (res.ok) {
        await refreshUser()
        setStep("success")
      } else {
        setError(data.error || "Invalid OTP")
      }
    } catch {
      setError("Something went wrong")
    } finally {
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
        body: JSON.stringify({ email: registeredEmail, purpose: "email-verification" }),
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

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="bg-card rounded-lg border p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
      </div>
    )
  }

  // Show "already logged in" only if user was logged in when they visited the page
  if (user && wasLoggedInOnMount.current === true && user.emailVerified) {
    return (
      <div className="bg-card rounded-lg border p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p className="mt-4 text-muted-foreground">Already logged in, redirecting...</p>
      </div>
    )
  }

  // Success screen
  if (step === "success") {
    return (
      <div className="bg-card rounded-lg border p-8 text-center">
        <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Account Verified!</h1>
        <p className="text-lg text-foreground">{registeredName}</p>
        <p className="text-muted-foreground">{registeredEmail}</p>
        <p className="text-sm text-muted-foreground mt-4">Welcome to ShopEase! Redirecting...</p>
      </div>
    )
  }

  // Verification screen
  if (step === "verify") {
    return (
      <div className="bg-card rounded-lg border p-8">
        <div className="text-center mb-8">
          <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Verify Your Email</h1>
          <p className="text-muted-foreground mt-1">
            We sent a 6-digit code to<br />
            <span className="font-medium text-foreground">{registeredEmail}</span>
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
                  onClick={handleResendOTP}
                  className="text-primary hover:underline"
                  disabled={loading}
                >
                  Resend Code
                </button>
              )}
            </p>
          </div>
        </form>
      </div>
    )
  }

  // Registration form
  return (
    <div className="bg-card rounded-lg border p-8">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold">Create Account</h1>
        <p className="text-muted-foreground mt-1">Join us and start shopping</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">{error}</div>}

        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground mt-6">
        Already have an account?{" "}
        <Link href={`/login${redirectUrl !== "/" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`} className="text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}

export default function RegisterPage() {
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
            <RegisterForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  )
}
