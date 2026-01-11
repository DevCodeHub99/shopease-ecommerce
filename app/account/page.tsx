"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useTheme } from "next-themes"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/auth-context"
import { 
  Package, 
  MapPin, 
  User, 
  LogOut, 
  ChevronRight, 
  Heart, 
  Settings,
  Shield,
  CheckCircle,
  AlertCircle,
  Loader2,
  ShieldCheck,
  History,
  Trash2,
  Sun,
  Moon,
  Monitor
} from "lucide-react"
import Image from "next/image"

export default function AccountPage() {
  const router = useRouter()
  const { user, loading, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login?redirect=/account")
    }
  }, [user, loading, router])

  if (loading || !user) {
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

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="text-2xl md:text-3xl font-bold mb-8">My Account</h1>

          {/* User Info Card */}
          <div className="bg-card rounded-lg border overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center border-4 border-background overflow-hidden relative">
                  {(user as any).profilePicture ? (
                    <Image
                      src={(user as any).profilePicture}
                      alt={user.name || "Profile"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-primary">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                  )}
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
                      <Link href="/account/verify-email">
                        <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full hover:bg-yellow-200 transition-colors cursor-pointer">
                          <AlertCircle className="h-3 w-3" />
                          Verify Email
                        </span>
                      </Link>
                    )}
                    {(user as any).twoFactorEnabled && (
                      <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        <ShieldCheck className="h-3 w-3" />
                        2FA
                      </span>
                    )}
                  </div>
                </div>
                <Link href="/account/profile">
                  <Settings className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
                </Link>
              </div>
            </div>
          </div>

          {/* Email Verification Banner */}
          {!user.emailVerified && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-medium text-yellow-800">Verify Your Email</h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    Verify your email to unlock OTP login and other features.
                  </p>
                </div>
                <Link href="/account/verify-email" className="text-sm font-medium text-yellow-700 hover:text-yellow-800">
                  Verify Now →
                </Link>
              </div>
            </div>
          )}

          {/* Menu Items */}
          <div className="bg-card rounded-lg border overflow-hidden">
            <Link href="/account/profile" className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">My Profile</p>
                <p className="text-sm text-muted-foreground">View and edit your profile details</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
            
            <div className="border-t" />
            
            <Link href="/account/orders" className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors">
              <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                <Package className="h-5 w-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">My Orders</p>
                <p className="text-sm text-muted-foreground">View and track your orders</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
            
            <div className="border-t" />
            
            <Link href="/account/wishlist" className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors">
              <div className="h-10 w-10 rounded-full bg-pink-100 flex items-center justify-center">
                <Heart className="h-5 w-5 text-pink-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">My Wishlist</p>
                <p className="text-sm text-muted-foreground">Items you&apos;ve saved for later</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
            
            <div className="border-t" />
            
            <Link href="/account/addresses" className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Saved Addresses</p>
                <p className="text-sm text-muted-foreground">Manage your delivery addresses</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
            
            <div className="border-t" />
            
            <Link href="/account/change-password" className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors">
              <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                <Shield className="h-5 w-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Change Password</p>
                <p className="text-sm text-muted-foreground">Update your account password</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
            
            <div className="border-t" />

            <Link href="/account/two-factor" className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors">
              <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-indigo-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Two-Factor Authentication</p>
                <p className="text-sm text-muted-foreground">Add extra security to your account</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
            
            <div className="border-t" />

            <Link href="/account/login-activity" className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors">
              <div className="h-10 w-10 rounded-full bg-cyan-100 flex items-center justify-center">
                <History className="h-5 w-5 text-cyan-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Login Activity</p>
                <p className="text-sm text-muted-foreground">View recent sign-in history</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
            
            <div className="border-t" />
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors w-full text-left"
            >
              <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                <LogOut className="h-5 w-5 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-destructive">Logout</p>
                <p className="text-sm text-muted-foreground">Sign out of your account</p>
              </div>
            </button>
          </div>

          {/* Danger Zone */}
          <div className="mt-6 bg-card rounded-lg border border-destructive/20 overflow-hidden">
            <div className="p-4 bg-destructive/5 border-b border-destructive/20">
              <h3 className="font-medium text-destructive">Danger Zone</h3>
            </div>
            <Link href="/account/delete-account" className="flex items-center gap-4 p-4 hover:bg-destructive/5 transition-colors">
              <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <Trash2 className="h-5 w-5 text-destructive" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-destructive">Delete Account</p>
                <p className="text-sm text-muted-foreground">Permanently delete your account and data</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
          </div>

          {/* Appearance Section */}
          <div className="mt-6 bg-card rounded-lg border overflow-hidden">
            <div className="p-4 border-b">
              <h3 className="font-medium">Appearance</h3>
              <p className="text-sm text-muted-foreground mt-1">Customize how ShopEase looks on your device</p>
            </div>
            {mounted && (
              <div className="p-4">
                <div className="flex items-center gap-2 p-1 bg-secondary rounded-lg">
                  <button
                    onClick={() => setTheme("light")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${
                      theme === "light" 
                        ? "bg-background text-foreground shadow-sm" 
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Sun className="h-4 w-4" />
                    Light
                  </button>
                  <button
                    onClick={() => setTheme("dark")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${
                      theme === "dark" 
                        ? "bg-background text-foreground shadow-sm" 
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Moon className="h-4 w-4" />
                    Dark
                  </button>
                  <button
                    onClick={() => setTheme("system")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${
                      theme === "system" 
                        ? "bg-background text-foreground shadow-sm" 
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Monitor className="h-4 w-4" />
                    System
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
