"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Loader2, CheckCircle, XCircle, Mail } from "lucide-react"

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!token) {
      setStatus("error")
      setMessage("Invalid verification link")
      return
    }

    const verifyEmail = async () => {
      try {
        const res = await fetch(`/api/auth/verify-email?token=${token}`)
        const data = await res.json()

        if (res.ok) {
          setStatus("success")
          setMessage(data.message || "Email verified successfully!")
        } else {
          setStatus("error")
          setMessage(data.error || "Verification failed")
        }
      } catch {
        setStatus("error")
        setMessage("Something went wrong. Please try again.")
      }
    }

    verifyEmail()
  }, [token])

  return (
    <div className="bg-card rounded-lg border p-8 text-center max-w-md mx-auto">
      {status === "loading" && (
        <>
          <Loader2 className="h-16 w-16 animate-spin mx-auto text-primary mb-4" />
          <h1 className="text-2xl font-bold mb-2">Verifying Your Email</h1>
          <p className="text-muted-foreground">Please wait while we verify your email address...</p>
        </>
      )}

      {status === "success" && (
        <>
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Email Verified!</h1>
          <p className="text-muted-foreground mb-6">{message}</p>
          <Button asChild>
            <Link href="/account">Go to Account</Link>
          </Button>
        </>
      )}

      {status === "error" && (
        <>
          <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="h-10 w-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Verification Failed</h1>
          <p className="text-muted-foreground mb-6">{message}</p>
          <div className="space-y-3">
            <Button asChild>
              <Link href="/account">Go to Account</Link>
            </Button>
            <p className="text-sm text-muted-foreground">
              You can request a new verification email from your account settings.
            </p>
          </div>
        </>
      )}
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-16">
        <div className="container mx-auto px-4">
          <Suspense fallback={
            <div className="bg-card rounded-lg border p-8 text-center max-w-md mx-auto">
              <Loader2 className="h-16 w-16 animate-spin mx-auto text-primary mb-4" />
              <h1 className="text-2xl font-bold mb-2">Loading...</h1>
            </div>
          }>
            <VerifyEmailContent />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  )
}
