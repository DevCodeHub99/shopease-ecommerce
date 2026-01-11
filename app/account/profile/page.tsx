"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-context"
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Pencil,
  X,
  Save,
  Camera,
  Trash2
} from "lucide-react"

export default function ProfilePage() {
  const router = useRouter()
  const { user, loading: authLoading, refreshUser } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadingPicture, setUploadingPicture] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  
  const [form, setForm] = useState({
    name: "",
    phone: "",
  })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/account/profile")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: (user as any).phone || "",
      })
    }
  }, [user])

  const handleSave = async () => {
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (res.ok) {
        await refreshUser()
        setSuccess("Profile updated successfully!")
        setIsEditing(false)
        setTimeout(() => setSuccess(""), 3000)
      } else {
        setError(data.error || "Failed to update profile")
      }
    } catch {
      setError("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: (user as any).phone || "",
      })
    }
    setIsEditing(false)
    setError("")
  }

  const handlePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingPicture(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("/api/auth/profile-picture", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (res.ok) {
        await refreshUser()
        setSuccess("Profile picture updated!")
        setTimeout(() => setSuccess(""), 3000)
      } else {
        setError(data.error || "Failed to upload picture")
      }
    } catch {
      setError("Failed to upload picture")
    } finally {
      setUploadingPicture(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleRemovePicture = async () => {
    if (!confirm("Remove your profile picture?")) return
    setUploadingPicture(true)
    try {
      const res = await fetch("/api/auth/profile-picture", { method: "DELETE" })
      if (res.ok) {
        await refreshUser()
        setSuccess("Profile picture removed")
        setTimeout(() => setSuccess(""), 3000)
      }
    } catch {
      setError("Failed to remove picture")
    } finally {
      setUploadingPicture(false)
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

  const memberSince = user.createdAt 
    ? new Date(user.createdAt).toLocaleDateString("en-IN", { 
        year: "numeric", 
        month: "long", 
        day: "numeric" 
      })
    : "N/A"

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          {/* Back Button */}
          <Link 
            href="/account" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Account
          </Link>

          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl md:text-3xl font-bold">My Profile</h1>
            {!isEditing && (
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Pencil className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            )}
          </div>

          {/* Success/Error Messages */}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              {success}
            </div>
          )}
          {error && (
            <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              {error}
            </div>
          )}

          {/* Profile Card */}
          <div className="bg-card rounded-lg border overflow-hidden">
            {/* Profile Header */}
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6">
              <div className="flex items-center gap-4">
                <div className="relative group">
                  <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center border-4 border-background overflow-hidden">
                    {(user as any).profilePicture ? (
                      <Image
                        src={(user as any).profilePicture}
                        alt={user.name || "Profile"}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-3xl font-bold text-primary">
                        {user.name?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  {/* Upload overlay */}
                  <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {uploadingPicture ? (
                      <Loader2 className="h-6 w-6 text-white animate-spin" />
                    ) : (
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="text-white hover:scale-110 transition-transform"
                      >
                        <Camera className="h-6 w-6" />
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handlePictureUpload}
                    className="hidden"
                  />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold">{user.name}</h2>
                  <p className="text-muted-foreground">{user.email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {user.emailVerified ? (
                      <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        <CheckCircle className="h-3 w-3" />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                        <AlertCircle className="h-3 w-3" />
                        Not Verified
                      </span>
                    )}
                  </div>
                </div>
                {(user as any).profilePicture && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={handleRemovePicture}
                    disabled={uploadingPicture}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Profile Details */}
            <div className="p-6 space-y-6">
              {isEditing ? (
                /* Edit Mode */
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Enter your full name"
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      value={user.email}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Email cannot be changed for security reasons
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="Enter your phone number"
                      disabled={loading}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button onClick={handleSave} disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Save Changes
                        </>
                      )}
                    </Button>
                    <Button variant="outline" onClick={handleCancel} disabled={loading}>
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                /* View Mode */
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-lg">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Full Name</p>
                      <p className="font-medium">{user.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-lg">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email Address</p>
                      <p className="font-medium">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-lg">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone Number</p>
                      <p className="font-medium">{(user as any).phone || "Not provided"}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-lg">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Member Since</p>
                      <p className="font-medium">{memberSince}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Email Verification Banner */}
          {!user.emailVerified && (
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-yellow-800">Verify Your Email</h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    Your email address is not verified. Verify your email to access all features like OTP login.
                  </p>
                  <Link href="/account/verify-email">
                    <Button size="sm" variant="outline" className="mt-3">
                      Verify Email
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Security Section */}
          <div className="mt-6 bg-card rounded-lg border p-6">
            <h3 className="font-semibold mb-4">Security</h3>
            <div className="space-y-3">
              <Link 
                href="/account/change-password"
                className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors"
              >
                <span>Change Password</span>
                <ArrowLeft className="h-4 w-4 rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
