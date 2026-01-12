"use client"

import type React from "react"

import Link from "next/link"
import Image from "next/image"
import { useState, useEffect, useRef } from "react"
import { ShoppingCart, User, Search, Menu, ChevronDown, Loader2, Package, MapPin, Heart, LogOut, ChevronRight, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"

interface Category {
  _id: string
  name: string
  slug: string
}

interface SearchResult {
  _id: string
  name: string
  slug: string
  price: number
  discountPrice?: number
  images: string[]
  category: string
}

export function Header() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [showResults, setShowResults] = useState(false)
  const [searching, setSearching] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const searchRef = useRef<HTMLDivElement>(null)
  const mobileSearchRef = useRef<HTMLInputElement>(null)
  const { itemCount } = useCart()
  const { user, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories")
        if (res.ok) {
          const data = await res.json()
          setCategories(data.categories || [])
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error)
      }
    }
    fetchCategories()
  }, [])

  // Search suggestions with debounce
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setSearching(true)
        try {
          const res = await fetch(`/api/products/search?q=${encodeURIComponent(searchQuery)}`)
          if (res.ok) {
            const data = await res.json()
            setSearchResults(data.products || [])
            setShowResults(true)
          }
        } catch (error) {
          console.error("Search error:", error)
        } finally {
          setSearching(false)
        }
      } else {
        setSearchResults([])
        setShowResults(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      setShowResults(false)
      setMobileSearchOpen(false)
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`)
    }
  }

  const handleResultClick = (slug: string) => {
    setShowResults(false)
    setMobileSearchOpen(false)
    setSearchQuery("")
    router.push(`/products/${slug}`)
  }

  // Focus mobile search input when opened
  useEffect(() => {
    if (mobileSearchOpen && mobileSearchRef.current) {
      mobileSearchRef.current.focus()
    }
  }, [mobileSearchOpen])

  return (
    <>
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight">ShopEase</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            {categories.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium hover:text-accent transition-colors">
                  Categories <ChevronDown className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  {categories.map((cat) => (
                    <DropdownMenuItem key={cat._id} asChild>
                      <Link href={`/products?category=${cat.slug}`}>{cat.name}</Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Link href="/products" className="text-sm font-medium hover:text-accent transition-colors">
              All Products
            </Link>
            <Link href="/products?new=true" className="text-sm font-medium hover:text-accent transition-colors">
              New Arrivals
            </Link>
          </nav>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full" ref={searchRef}>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowResults(true)}
                className="pl-10 bg-secondary border-0"
              />
              {searching && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
              )}
              
              {/* Search Results Dropdown */}
              {showResults && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-card border rounded-lg shadow-lg overflow-hidden z-50">
                  {searchResults.map((product) => (
                    <button
                      key={product._id}
                      type="button"
                      onClick={() => handleResultClick(product.slug)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-secondary transition-colors text-left"
                    >
                      <div className="relative w-10 h-10 rounded bg-secondary overflow-hidden flex-shrink-0">
                        <Image
                          src={product.images[0] || "/placeholder.svg"}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{product.category.replace("-", " ")}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold">₹{(product.discountPrice || product.price).toLocaleString()}</p>
                        {product.discountPrice && (
                          <p className="text-xs text-muted-foreground line-through">₹{product.price.toLocaleString()}</p>
                        )}
                      </div>
                    </button>
                  ))}
                  <Link
                    href={`/products?search=${encodeURIComponent(searchQuery)}`}
                    onClick={() => setShowResults(false)}
                    className="block p-3 text-center text-sm text-accent hover:bg-secondary transition-colors border-t"
                  >
                    View all results for "{searchQuery}"
                  </Link>
                </div>
              )}
              
              {/* No results */}
              {showResults && searchQuery.length >= 2 && searchResults.length === 0 && !searching && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-card border rounded-lg shadow-lg p-4 text-center text-sm text-muted-foreground z-50">
                  No products found for "{searchQuery}"
                </div>
              )}
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Mobile Search Icon */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden"
              onClick={() => setMobileSearchOpen(true)}
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="hidden sm:flex">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/account">My Account</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/orders">My Orders</Link>
                  </DropdownMenuItem>
                  {user.role === "admin" && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin/login">Admin Panel</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => logout()}>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                <Link href="/login">Sign In</Link>
              </Button>
            )}

            {/* Cart */}
            <Button variant="ghost" size="icon" asChild className="relative">
              <Link href="/cart">
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-accent">
                    {itemCount}
                  </Badge>
                )}
              </Link>
            </Button>

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:w-[400px] p-0 flex flex-col">
                {/* User Profile Section */}
                <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-5 pt-12">
                  {user ? (
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center border-2 border-background overflow-hidden relative shrink-0">
                        {(user as any).profilePicture ? (
                          <Image
                            src={(user as any).profilePicture}
                            alt={user.name || "Profile"}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <span className="text-xl font-bold text-primary">
                            {user.name?.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-lg truncate">{user.name}</p>
                        <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-full bg-secondary flex items-center justify-center shrink-0">
                        <User className="h-7 w-7 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-lg">Welcome!</p>
                        <p className="text-sm text-muted-foreground">Sign in to your account</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Auth Buttons for Guest */}
                {!user && (
                  <div className="p-4 flex gap-3 border-b">
                    <Button className="flex-1" onClick={() => { setMobileMenuOpen(false); router.push("/login"); }}>
                      Sign In
                    </Button>
                    <Button variant="outline" className="flex-1" onClick={() => { setMobileMenuOpen(false); router.push("/register"); }}>
                      Register
                    </Button>
                  </div>
                )}

                {/* Quick Actions for Logged In User */}
                {user && (
                  <div className="grid grid-cols-4 gap-2 p-4 border-b">
                    <button
                      onClick={() => { setMobileMenuOpen(false); router.push("/account"); }}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-xl hover:bg-secondary transition-colors"
                    >
                      <div className="h-11 w-11 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <span className="text-xs font-medium">Account</span>
                    </button>
                    <button
                      onClick={() => { setMobileMenuOpen(false); router.push("/account/orders"); }}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-xl hover:bg-secondary transition-colors"
                    >
                      <div className="h-11 w-11 rounded-full bg-purple-100 flex items-center justify-center">
                        <Package className="h-5 w-5 text-purple-600" />
                      </div>
                      <span className="text-xs font-medium">Orders</span>
                    </button>
                    <button
                      onClick={() => { setMobileMenuOpen(false); router.push("/account/wishlist"); }}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-xl hover:bg-secondary transition-colors"
                    >
                      <div className="h-11 w-11 rounded-full bg-pink-100 flex items-center justify-center">
                        <Heart className="h-5 w-5 text-pink-600" />
                      </div>
                      <span className="text-xs font-medium">Wishlist</span>
                    </button>
                    <button
                      onClick={() => { setMobileMenuOpen(false); router.push("/cart"); }}
                      className="flex flex-col items-center gap-1.5 p-3 rounded-xl hover:bg-secondary transition-colors"
                    >
                      <div className="h-11 w-11 rounded-full bg-green-100 flex items-center justify-center relative">
                        <ShoppingCart className="h-5 w-5 text-green-600" />
                        {itemCount > 0 && (
                          <span className="absolute -top-1 -right-1 h-5 w-5 bg-accent text-accent-foreground text-xs rounded-full flex items-center justify-center font-medium">
                            {itemCount}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium">Cart</span>
                    </button>
                  </div>
                )}

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto">
                  {/* Navigation Links */}
                  <nav className="p-4">
                    <p className="px-2 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Shop</p>
                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false)
                          router.push("/products")
                        }}
                        className="w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-secondary transition-colors text-left"
                      >
                        <span className="font-medium">All Products</span>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false)
                          router.push("/products?new=true")
                        }}
                        className="w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-secondary transition-colors text-left"
                      >
                        <span className="font-medium">New Arrivals</span>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </button>
                    </div>
                  </nav>

                  {/* Categories */}
                  {categories.length > 0 && (
                    <nav className="px-4 pb-4">
                      <p className="px-2 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categories</p>
                      <div className="space-y-1">
                        {categories.map((cat) => (
                          <button
                            key={cat._id}
                            onClick={() => {
                              setMobileMenuOpen(false)
                              router.push(`/products?category=${cat.slug}`)
                            }}
                            className="w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-secondary transition-colors text-left"
                          >
                            <span>{cat.name}</span>
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                          </button>
                        ))}
                      </div>
                    </nav>
                  )}

                  {/* Help Links */}
                  <nav className="px-4 pb-6">
                    <p className="px-2 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Support</p>
                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false)
                          router.push("/contact")
                        }}
                        className="w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-secondary transition-colors text-left"
                      >
                        <span>Contact Us</span>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </button>
                    </div>
                  </nav>
                </div>

                {/* Logout Button at Bottom */}
                {user && (
                  <div className="border-t p-4 mt-auto bg-card">
                    <Button
                      variant="outline"
                      className="w-full gap-2 h-11"
                      onClick={() => {
                        logout()
                        setMobileMenuOpen(false)
                      }}
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </Button>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>

    {/* Mobile Search Overlay */}
    {mobileSearchOpen && (
      <div className="fixed inset-0 z-[60] md:hidden">
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          onClick={() => setMobileSearchOpen(false)}
        />
        
        {/* Search Container */}
        <div className="relative bg-card border-b shadow-lg">
          <div className="container mx-auto px-4">
            <form onSubmit={handleSearch} className="flex items-center gap-2 h-16">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  ref={mobileSearchRef}
                  type="search"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-secondary border-0 h-10"
                  autoFocus
                />
                {searching && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                )}
              </div>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setMobileSearchOpen(false)
                  setSearchQuery("")
                  setSearchResults([])
                }}
              >
                Cancel
              </Button>
            </form>
          </div>
          
          {/* Mobile Search Results */}
          {searchResults.length > 0 && (
            <div className="border-t max-h-[60vh] overflow-y-auto">
              {searchResults.map((product) => (
                <button
                  key={product._id}
                  type="button"
                  onClick={() => handleResultClick(product.slug)}
                  className="w-full flex items-center gap-3 p-3 hover:bg-secondary transition-colors text-left border-b last:border-b-0"
                >
                  <div className="relative w-12 h-12 rounded bg-secondary overflow-hidden flex-shrink-0">
                    <Image
                      src={product.images[0] || "/placeholder.svg"}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{product.category.replace("-", " ")}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold">₹{(product.discountPrice || product.price).toLocaleString()}</p>
                    {product.discountPrice && (
                      <p className="text-xs text-muted-foreground line-through">₹{product.price.toLocaleString()}</p>
                    )}
                  </div>
                </button>
              ))}
              <Link
                href={`/products?search=${encodeURIComponent(searchQuery)}`}
                onClick={() => {
                  setMobileSearchOpen(false)
                  setSearchQuery("")
                }}
                className="block p-3 text-center text-sm text-accent hover:bg-secondary transition-colors"
              >
                View all results for "{searchQuery}"
              </Link>
            </div>
          )}
          
          {/* No results */}
          {searchQuery.length >= 2 && searchResults.length === 0 && !searching && (
            <div className="border-t p-4 text-center text-sm text-muted-foreground">
              No products found for "{searchQuery}"
            </div>
          )}
        </div>
      </div>
    )}
    </>
  )
}
