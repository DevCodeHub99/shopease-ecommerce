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
import { useAuth } from "@/lib/auth-context"
import { Loader2, CheckCircle } from "lucide-react"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectUrl = searchParams.get("redirect") || "/"
  const { user, loading: authLoading, login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({ email: "", password: "" })
  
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const result = await login(form.email, form.password)

    if (result.success) {
      setShowWelcome(true)
    } else {
      setError(result.error || "Invalid credentials")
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

  return (
    <div className="bg-card rounded-lg border p-8">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold">Welcome Back</h1>
        <p className="text-muted-foreground mt-1">Sign in to your account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">{error}</div>}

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
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/forgot-password" className="text-xs text-accent hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">Or</span>
        </div>
      </div>

      <Link href={`/login-otp${redirectUrl !== "/" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`}>
        <Button variant="outline" className="w-full">
          Login with OTP
        </Button>
      </Link>

      <p className="text-center text-sm text-muted-foreground mt-6">
        Don&apos;t have an account?{" "}
        <Link href={`/register${redirectUrl !== "/" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`} className="text-accent hover:underline">
          Create one
        </Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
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
            <LoginForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  )
}
