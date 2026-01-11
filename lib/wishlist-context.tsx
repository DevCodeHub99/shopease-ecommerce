"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useAuth } from "./auth-context"

interface WishlistContextType {
  wishlist: string[]
  isInWishlist: (productId: string) => boolean
  toggleWishlist: (productId: string) => Promise<{ success: boolean; error?: string }>
  loading: boolean
  error: string | null
  clearError: () => void
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [wishlist, setWishlist] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      fetchWishlist()
    } else {
      setWishlist([])
    }
  }, [user])

  const fetchWishlist = async () => {
    try {
      const res = await fetch("/api/wishlist")
      if (res.ok) {
        const data = await res.json()
        setWishlist(data.products?.map((p: any) => String(p._id)) || [])
      }
    } catch {
      console.error("Failed to fetch wishlist")
    }
  }

  const isInWishlist = (productId: string) => {
    return wishlist.includes(productId)
  }

  const toggleWishlist = async (productId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: "Please login to manage wishlist" }
    }

    setLoading(true)
    setError(null)
    const isCurrentlyInWishlist = isInWishlist(productId)

    try {
      if (isCurrentlyInWishlist) {
        const res = await fetch(`/api/wishlist?productId=${productId}`, {
          method: "DELETE",
        })
        if (res.ok) {
          setWishlist((prev) => prev.filter((id) => id !== productId))
          return { success: true }
        } else {
          const data = await res.json()
          const errorMsg = data.error || "Failed to remove from wishlist"
          setError(errorMsg)
          return { success: false, error: errorMsg }
        }
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        })
        if (res.ok) {
          setWishlist((prev) => [...prev, productId])
          return { success: true }
        } else {
          const data = await res.json()
          const errorMsg = data.error || "Failed to add to wishlist"
          setError(errorMsg)
          return { success: false, error: errorMsg }
        }
      }
    } catch {
      const errorMsg = "Network error. Please try again."
      setError(errorMsg)
      return { success: false, error: errorMsg }
    } finally {
      setLoading(false)
    }
  }

  const clearError = () => setError(null)

  return (
    <WishlistContext.Provider value={{ wishlist, isInWishlist, toggleWishlist, loading, error, clearError }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider")
  }
  return context
}
