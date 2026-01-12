"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { useTheme } from "next-themes"
import { ShieldCheck, Truck, RefreshCw, Headphones, Sun, Moon, Monitor } from "lucide-react"

interface Category {
  _id: string
  name: string
  slug: string
}

export function Footer() {
  const [categories, setCategories] = useState<Category[]>([])
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories")
        if (res.ok) {
          const data = await res.json()
          setCategories(data.categories?.slice(0, 4) || []) // Show max 4 categories
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error)
      }
    }
    fetchCategories()
  }, [])
  return (
    <footer className="bg-primary text-primary-foreground">
      {/* Trust Indicators */}
      <div className="border-b border-primary-foreground/10">
        <div className="container mx-auto px-4 py-6 sm:py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-3 text-center sm:text-left">
              <ShieldCheck className="h-6 w-6 sm:h-8 sm:w-8 shrink-0" />
              <div>
                <p className="font-medium text-sm sm:text-base">Secure Payments</p>
                <p className="text-xs sm:text-sm opacity-80">100% Protected</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-3 text-center sm:text-left">
              <Truck className="h-6 w-6 sm:h-8 sm:w-8 shrink-0" />
              <div>
                <p className="font-medium text-sm sm:text-base">Fast Delivery</p>
                <p className="text-xs sm:text-sm opacity-80">Free over ₹500</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-3 text-center sm:text-left">
              <RefreshCw className="h-6 w-6 sm:h-8 sm:w-8 shrink-0" />
              <div>
                <p className="font-medium text-sm sm:text-base">Easy Returns</p>
                <p className="text-xs sm:text-sm opacity-80">7-day return policy</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-3 text-center sm:text-left">
              <Headphones className="h-6 w-6 sm:h-8 sm:w-8 shrink-0" />
              <div>
                <p className="font-medium text-sm sm:text-base">24/7 Support</p>
                <p className="text-xs sm:text-sm opacity-80">We are here to help</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-4">Shop</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/products" className="opacity-80 hover:opacity-100 transition-opacity">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products?new=true" className="opacity-80 hover:opacity-100 transition-opacity">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/products?featured=true" className="opacity-80 hover:opacity-100 transition-opacity">
                  Featured
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat._id}>
                  <Link href={`/products?category=${cat.slug}`} className="opacity-80 hover:opacity-100 transition-opacity">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-4">Account</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/login" className="opacity-80 hover:opacity-100 transition-opacity">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="opacity-80 hover:opacity-100 transition-opacity">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="opacity-80 hover:opacity-100 transition-opacity">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/cart" className="opacity-80 hover:opacity-100 transition-opacity">
                  View Cart
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-4">Help</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/contact" className="opacity-80 hover:opacity-100 transition-opacity">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/contact#faq" className="opacity-80 hover:opacity-100 transition-opacity">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/contact" className="opacity-80 hover:opacity-100 transition-opacity">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link href="/contact" className="opacity-80 hover:opacity-100 transition-opacity">
                  Return Policy
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="opacity-80 hover:opacity-100 transition-opacity">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-80 hover:opacity-100 transition-opacity">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-80 hover:opacity-100 transition-opacity">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-primary-foreground/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm opacity-80">© {new Date().getFullYear()} ShopEase. All rights reserved.</p>
            
            {/* Theme Toggle */}
            {mounted && (
              <div className="flex items-center gap-1 bg-primary-foreground/10 rounded-full p-1">
                <button
                  onClick={() => setTheme("light")}
                  className={`p-2 rounded-full transition-all ${
                    theme === "light" 
                      ? "bg-primary-foreground text-primary" 
                      : "text-primary-foreground/70 hover:text-primary-foreground"
                  }`}
                  title="Light mode"
                >
                  <Sun className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setTheme("dark")}
                  className={`p-2 rounded-full transition-all ${
                    theme === "dark" 
                      ? "bg-primary-foreground text-primary" 
                      : "text-primary-foreground/70 hover:text-primary-foreground"
                  }`}
                  title="Dark mode"
                >
                  <Moon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setTheme("system")}
                  className={`p-2 rounded-full transition-all ${
                    theme === "system" 
                      ? "bg-primary-foreground text-primary" 
                      : "text-primary-foreground/70 hover:text-primary-foreground"
                  }`}
                  title="System preference"
                >
                  <Monitor className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
