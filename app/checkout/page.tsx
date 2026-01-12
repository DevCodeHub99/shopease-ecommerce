"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { ArrowLeft, Loader2, ShieldCheck, CreditCard, Wallet, Banknote, Tag, X } from "lucide-react"

export default function CheckoutPage() {
  const router = useRouter()
  const { items, subtotal, clearCart } = useCart()
  const { user, loading: authLoading } = useAuth()
  const [loading, setLoading] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("cod")
  const [address, setAddress] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
  })
  const [savedAddresses, setSavedAddresses] = useState<any[]>([])
  const [couponCode, setCouponCode] = useState("")
  const [couponLoading, setCouponLoading] = useState(false)
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string
    discount: number
    discountType: string
    discountValue: number
  } | null>(null)
  const [couponError, setCouponError] = useState("")

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/checkout")
    }
  }, [user, authLoading, router])

  // Load saved addresses and pre-fill default
  useEffect(() => {
    if (user) {
      setAddress((prev) => ({ ...prev, name: user.name || "" }))
      
      fetch("/api/addresses")
        .then((res) => res.json())
        .then((data) => {
          if (data.addresses && data.addresses.length > 0) {
            setSavedAddresses(data.addresses)
            const defaultAddr = data.addresses.find((a: any) => a.isDefault) || data.addresses[0]
            if (defaultAddr) {
              setAddress({
                name: defaultAddr.name,
                phone: defaultAddr.phone,
                street: defaultAddr.street,
                city: defaultAddr.city,
                state: defaultAddr.state,
                pincode: defaultAddr.pincode,
              })
            }
          }
        })
        .catch(() => {})
    }
  }, [user])

  const deliveryFee = subtotal > 500 ? 0 : 40
  const discount = appliedCoupon?.discount || 0
  const tax = Math.round((subtotal - discount) * 0.18)
  const total = subtotal - discount + deliveryFee + tax

  const applyCoupon = async () => {
    if (!couponCode.trim()) return
    
    setCouponLoading(true)
    setCouponError("")
    
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal }),
      })
      
      const data = await res.json()
      
      if (res.ok && data.valid) {
        setAppliedCoupon(data.coupon)
        setCouponCode("")
      } else {
        setCouponError(data.error || "Invalid coupon")
      }
    } catch {
      setCouponError("Failed to apply coupon")
    } finally {
      setCouponLoading(false)
    }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
    setCouponError("")
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          shippingAddress: address,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          discount,
        }),
      })

      const data = await res.json()

      if (res.ok) {
        clearCart()
        router.push(`/order-success?orderId=${data.orderId}`)
      } else if (res.status === 401) {
        // Session expired, redirect to login
        alert("Your session has expired. Please login again.")
        router.push("/login?redirect=/checkout")
      } else {
        alert(data.error || "Something went wrong")
      }
    } catch {
      alert("Failed to place order")
    } finally {
      setLoading(false)
    }
  }

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-16">
          <div className="container mx-auto px-4 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            <p className="mt-4 text-muted-foreground">Loading...</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  // Redirect handled by useEffect, show nothing while redirecting
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-16">
          <div className="container mx-auto px-4 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            <p className="mt-4 text-muted-foreground">Redirecting to login...</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
            <Button asChild>
              <Link href="/products">Start Shopping</Link>
            </Button>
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
        <div className="container mx-auto px-4">
          <Button variant="ghost" size="sm" asChild className="mb-6 gap-1 pl-0">
            <Link href="/cart">
              <ArrowLeft className="h-4 w-4" />
              Back to Cart
            </Link>
          </Button>

          <h1 className="text-2xl md:text-3xl font-bold mb-8">Checkout</h1>

          <form onSubmit={handleSubmit}>
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Shipping & Payment */}
              <div className="lg:col-span-2 space-y-8">
                {/* Shipping Address */}
                <div className="bg-card rounded-lg border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold">Shipping Address</h2>
                    {savedAddresses.length > 0 && (
                      <Link href="/account/addresses" className="text-sm text-accent hover:underline">
                        Manage Addresses
                      </Link>
                    )}
                  </div>
                  
                  {/* Saved Address Selector */}
                  {savedAddresses.length > 1 && (
                    <div className="mb-4">
                      <Label className="text-sm text-muted-foreground mb-2 block">Select saved address</Label>
                      <div className="flex flex-wrap gap-2">
                        {savedAddresses.map((addr: any) => (
                          <Button
                            key={String(addr._id)}
                            type="button"
                            variant={address.street === addr.street && address.pincode === addr.pincode ? "default" : "outline"}
                            size="sm"
                            onClick={() => setAddress({
                              name: addr.name,
                              phone: addr.phone,
                              street: addr.street,
                              city: addr.city,
                              state: addr.state,
                              pincode: addr.pincode,
                            })}
                          >
                            {addr.city} {addr.isDefault && "(Default)"}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid gap-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input id="name" name="name" value={address.name} onChange={handleInputChange} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          value={address.phone}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="street">Street Address</Label>
                      <Input id="street" name="street" value={address.street} onChange={handleInputChange} required />
                    </div>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input id="city" name="city" value={address.city} onChange={handleInputChange} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="state">State</Label>
                        <Input id="state" name="state" value={address.state} onChange={handleInputChange} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pincode">PIN Code</Label>
                        <Input
                          id="pincode"
                          name="pincode"
                          value={address.pincode}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-card rounded-lg border p-6">
                  <h2 className="text-lg font-bold mb-4">Payment Method</h2>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="space-y-3">
                      <Label
                        htmlFor="cod"
                        className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-secondary transition-colors"
                      >
                        <RadioGroupItem value="cod" id="cod" />
                        <Banknote className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="font-medium">Cash on Delivery</p>
                          <p className="text-sm text-muted-foreground">Pay when you receive</p>
                        </div>
                      </Label>
                      <Label
                        htmlFor="upi"
                        className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer opacity-50"
                      >
                        <RadioGroupItem value="upi" id="upi" disabled />
                        <Wallet className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="font-medium">UPI</p>
                          <p className="text-sm text-muted-foreground">Coming Soon</p>
                        </div>
                      </Label>
                      <Label
                        htmlFor="card"
                        className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer opacity-50"
                      >
                        <RadioGroupItem value="card" id="card" disabled />
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="font-medium">Credit / Debit Card</p>
                          <p className="text-sm text-muted-foreground">Coming Soon</p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-card rounded-lg border p-6 sticky top-24">
                  <h2 className="text-lg font-bold mb-4">Order Summary</h2>

                  {/* Items */}
                  <div className="space-y-3 mb-4">
                    {items.map((item) => (
                      <div key={item.productId} className="flex gap-2 sm:gap-3">
                        <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-md overflow-hidden bg-secondary shrink-0">
                          <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium truncate">{item.name}</p>
                          <p className="text-xs sm:text-sm text-muted-foreground">Qty: {item.quantity}</p>
                          <p className="text-xs sm:text-sm font-medium">₹{(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator className="my-4" />

                  {/* Coupon Code */}
                  <div className="mb-4">
                    <p className="text-sm font-medium mb-2">Have a coupon?</p>
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-3">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-medium text-green-700 dark:text-green-400">
                            {appliedCoupon.code}
                          </span>
                          <span className="text-sm text-green-600">
                            (-₹{appliedCoupon.discount.toLocaleString()})
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={removeCoupon}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter coupon code"
                          value={couponCode}
                          onChange={(e) => {
                            setCouponCode(e.target.value.toUpperCase())
                            setCouponError("")
                          }}
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={applyCoupon}
                          disabled={couponLoading || !couponCode.trim()}
                        >
                          {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                        </Button>
                      </div>
                    )}
                    {couponError && (
                      <p className="text-sm text-destructive mt-1">{couponError}</p>
                    )}
                  </div>

                  <Separator className="my-4" />

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>₹{subtotal.toLocaleString()}</span>
                    </div>
                    {appliedCoupon && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount ({appliedCoupon.code})</span>
                        <span>-₹{discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Delivery</span>
                      <span>{deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax (18% GST)</span>
                      <span>₹{tax.toLocaleString()}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-base font-bold">
                      <span>Total</span>
                      <span>₹{total.toLocaleString()}</span>
                    </div>
                  </div>

                  <Button type="submit" className="w-full mt-6" size="lg" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      `Place Order - ₹${total.toLocaleString()}`
                    )}
                  </Button>

                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <ShieldCheck className="h-4 w-4" />
                    Secure checkout
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  )
}
