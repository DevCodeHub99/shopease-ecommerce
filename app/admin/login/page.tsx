"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Shield, CheckCircle } from "lucide-react"

export default function AdminLoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [error, setError] = useState("")
  const [form, setForm] = useState({ email: "", password: "" })
  const [showWelcome, setShowWelcome] = useState(false)
  const [adminUser, setAdminUser] = useState<{ name: string; email: string } | null>(null)
  
  const wasAdminOnMount = useRef<boolean | null>(null)

  // Check if already logged in as admin
  useEffect(() => {
    const checkAdminAuth = async () => {
      try {
        const res = await fetch("/api/admin/auth/me")
        if (res.ok) {
          const data = await res.json()
          if (data.user && data.user.role === "admin") {
            if (wasAdminOnMount.current === null) {
              wasAdminOnMount.current = true
            }
            router.push("/admin")
            return
          }
        }
      } catch {
        // Not logged in
      }
      if (wasAdminOnMount.current === null) {
        wasAdminOnMount.current = false
      }
      setCheckingAuth(false)
    }
    checkAdminAuth()
  }, [router])

  // Redirect after welcome screen
  useEffect(() => {
    if (showWelcome && adminUser) {
      const timer = setTimeout(() => {
        router.push("/admin")
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [showWelcome, adminUser, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (res.ok && data.user) {
        setAdminUser(data.user)
        setShowWelcome(true)
      } else {
        setError(data.error || "Invalid credentials")
        setLoading(false)
      }
    } catch {
      setError("Something went wrong")
      setLoading(false)
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  // Show welcome screen after successful login
  if (showWelcome && adminUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="bg-card rounded-lg border p-8 text-center w-full max-w-md mx-4">
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Welcome, Admin!</h1>
          <p className="text-lg text-foreground">{adminUser.name}</p>
          <p className="text-muted-foreground">{adminUser.email}</p>
          <p className="text-sm text-muted-foreground mt-4">Redirecting to dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="bg-card rounded-lg border p-8 w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Admin Login</h1>
          <p className="text-muted-foreground mt-1">ShopEase Administration</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              disabled={loading}
              placeholder="admin@shopease.com"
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

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In to Admin"
            )}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground mt-6">
          This area is restricted to administrators only.
        </p>
      </div>
    </div>
  )
}
