"use client"

import { useState, useEffect } from "react"

interface RecentProduct {
  _id: string
  name: string
  slug: string
  price: number
  discountPrice?: number
  images: string[]
  viewedAt: number
}

const STORAGE_KEY = "recently-viewed"
const MAX_ITEMS = 10

export function useRecentlyViewed() {
  const [recentProducts, setRecentProducts] = useState<RecentProduct[]>([])

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setRecentProducts(JSON.parse(stored))
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
  }, [])

  const addProduct = (product: Omit<RecentProduct, "viewedAt">) => {
    setRecentProducts((prev) => {
      // Remove if already exists
      const filtered = prev.filter((p) => p._id !== product._id)
      // Add to beginning
      const updated = [{ ...product, viewedAt: Date.now() }, ...filtered].slice(0, MAX_ITEMS)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }

  const clearHistory = () => {
    localStorage.removeItem(STORAGE_KEY)
    setRecentProducts([])
  }

  return { recentProducts, addProduct, clearHistory }
}
