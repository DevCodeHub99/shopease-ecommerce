"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { useAuth } from "@/lib/auth-context"
import { ArrowLeft, AlertTriangle, Trash2, Loader2, ShieldAlert } from "lucide-react"

export default function DeleteAccountPage() {
  const router = useRouter()
  const { user, loading: authLoading, logout } = useAuth()
  const [password, setPassword] = useState("")
  const [confirmText, setConfirmText] = useState("")
  const [understood, setUnderstood] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/account/delete-account")
    }
  }, [user, authLoading, router])

  const canDelete = password && confirmText === "DELETE" && understood

  const handleDelete = async () => {
    if (!canDelete) return
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/delete-account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })

      const data = await res.json()

      if (res.ok) {
        await logout()
        router.push("/?deleted=true")
      } else {
        setError(data.error || "Failed to delete account")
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
        <div className="container mx-auto px-4 max-w-xl">
          <Link href="/account" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Account
          </Link>

          <div className="bg-card rounded-lg border overflow-hidden">
            {/* Header */}
            <div className="bg-destructive/10 p-6 border-b border-destructive/20">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-destructive/20 rounded-lg">
                  <ShieldAlert className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-destructive">Delete Account</h1>
                  <p className="text-sm text-muted-foreground">This action cannot be undone</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Warning */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-yellow-800">What happens when you delete your account:</h3>
                    <ul className="text-sm text-yellow-700 mt-2 space-y-1 list-disc list-inside">
                      <li>All your personal data will be permanently deleted</li>
                      <li>Your order history will be anonymized</li>
                      <li>Saved addresses and payment methods will be removed</li>
                      <li>You will lose access to any pending orders</li>
                      <li>This action cannot be reversed</li>
                    </ul>
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Confirmation Form */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Enter your password to confirm</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your current password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm">Type DELETE to confirm</Label>
                  <Input
                    id="confirm"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
                    placeholder="Type DELETE"
                  />
                </div>

                <div className="flex items-start gap-2">
                  <Checkbox
                    id="understood"
                    checked={understood}
                    onCheckedChange={(checked) => setUnderstood(checked as boolean)}
                  />
                  <Label htmlFor="understood" className="text-sm leading-tight cursor-pointer">
                    I understand that this action is permanent and all my data will be deleted forever.
                  </Label>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                <Button variant="outline" className="flex-1" onClick={() => router.push("/account")}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={handleDelete}
                  disabled={!canDelete || loading}
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Deleting...</>
                  ) : (
                    <><Trash2 className="h-4 w-4 mr-2" /> Delete My Account</>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
