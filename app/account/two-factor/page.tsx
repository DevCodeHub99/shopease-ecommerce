"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-context"
import { ArrowLeft, Shield, ShieldCheck, ShieldOff, Loader2, CheckCircle, Mail, Smartphone } from "lucide-react"

export default function TwoFactorPage() {
  const router = useRouter()
  const { user, loading: authLoading, refreshUser } = useAuth()
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [twoFactorMethod, setTwoFactorMethod] = useState<"email" | "none">("none")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [showVerification, setShowVerification] = useState(false)
  const [otp, setOtp] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/account/two-factor")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) fetchSettings()
  }, [user])

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/auth/two-factor")
      if (res.ok) {
        const data = await res.json()
        setTwoFactorEnabled(data.enabled)
        setTwoFactorMethod(data.method || "none")
      }
    } catch (error) {
      console.error("Failed to fetch 2FA settings:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleEnable = async () => {
    setError("")
    setSaving(true)
    try {
      const res = await fetch("/api/auth/two-factor/enable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method: "email" }),
      })
      const data = await res.json()
      if (res.ok) {
        setShowVerification(true)
      } else {
        setError(data.error || "Failed to enable 2FA")
      }
    } catch {
      setError("Something went wrong")
    } finally {
      setSaving(false)
    }
  }

  const handleVerify = async () => {
    setError("")
    setVerifying(true)
    try {
      const res = await fetch("/api/auth/two-factor/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      })
      const data = await res.json()
      if (res.ok) {
        setTwoFactorEnabled(true)
        setTwoFactorMethod("email")
        setShowVerification(false)
        setOtp("")
        setSuccess("Two-factor authentication enabled successfully!")
        setTimeout(() => setSuccess(""), 3000)
      } else {
        setError(data.error || "Invalid code")
      }
    } catch {
      setError("Something went wrong")
    } finally {
      setVerifying(false)
    }
  }

  const handleDisable = async () => {
    if (!confirm("Are you sure you want to disable two-factor authentication?")) return
    setError("")
    setSaving(true)
    try {
      const res = await fetch("/api/auth/two-factor/disable", { method: "POST" })
      if (res.ok) {
        setTwoFactorEnabled(false)
        setTwoFactorMethod("none")
        setSuccess("Two-factor authentication disabled")
        setTimeout(() => setSuccess(""), 3000)
      }
    } catch {
      setError("Something went wrong")
    } finally {
      setSaving(false)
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
        <div className="container mx-auto px-4 max-w-xl">
          <Link href="/account" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Account
          </Link>

          <div className="flex items-center gap-3 mb-8">
            <div className={`p-3 rounded-lg ${twoFactorEnabled ? "bg-green-100" : "bg-secondary"}`}>
              {twoFactorEnabled ? <ShieldCheck className="h-6 w-6 text-green-600" /> : <Shield className="h-6 w-6 text-muted-foreground" />}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Two-Factor Authentication</h1>
              <p className="text-muted-foreground">Add an extra layer of security to your account</p>
            </div>
          </div>

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              {success}
            </div>
          )}

          {error && (
            <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            </div>
          ) : showVerification ? (
            /* Verification Step */
            <div className="bg-card rounded-lg border p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold">Verify Your Email</h2>
                <p className="text-muted-foreground mt-2">
                  We've sent a 6-digit code to <span className="font-medium">{user.email}</span>
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="otp">Enter verification code</Label>
                  <Input
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    className="text-center text-2xl tracking-widest"
                    maxLength={6}
                  />
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setShowVerification(false)}>
                    Cancel
                  </Button>
                  <Button className="flex-1" onClick={handleVerify} disabled={otp.length !== 6 || verifying}>
                    {verifying ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Verifying...</> : "Verify & Enable"}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            /* Main Content */
            <div className="space-y-6">
              {/* Current Status */}
              <div className={`rounded-lg border p-6 ${twoFactorEnabled ? "bg-green-50 border-green-200" : "bg-card"}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {twoFactorEnabled ? (
                      <ShieldCheck className="h-8 w-8 text-green-600" />
                    ) : (
                      <ShieldOff className="h-8 w-8 text-muted-foreground" />
                    )}
                    <div>
                      <h3 className="font-semibold">
                        {twoFactorEnabled ? "2FA is Enabled" : "2FA is Disabled"}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {twoFactorEnabled 
                          ? `Using ${twoFactorMethod === "email" ? "Email" : "Authenticator"} verification`
                          : "Your account is less secure without 2FA"
                        }
                      </p>
                    </div>
                  </div>
                  {twoFactorEnabled ? (
                    <Button variant="outline" onClick={handleDisable} disabled={saving}>
                      {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Disable"}
                    </Button>
                  ) : (
                    <Button onClick={handleEnable} disabled={saving}>
                      {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Enabling...</> : "Enable 2FA"}
                    </Button>
                  )}
                </div>
              </div>

              {/* How it works */}
              <div className="bg-card rounded-lg border p-6">
                <h3 className="font-semibold mb-4">How it works</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">1</div>
                    <div>
                      <p className="font-medium">Sign in with your password</p>
                      <p className="text-sm text-muted-foreground">Enter your email and password as usual</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">2</div>
                    <div>
                      <p className="font-medium">Receive verification code</p>
                      <p className="text-sm text-muted-foreground">A 6-digit code will be sent to your email</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">3</div>
                    <div>
                      <p className="font-medium">Enter the code</p>
                      <p className="text-sm text-muted-foreground">Complete sign-in by entering the verification code</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
