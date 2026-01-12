"use client"

import Link from "next/link"
import Image from "next/image"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, LogIn } from "lucide-react"

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal, itemCount } = useCart()
  const { user, loading: authLoading } = useAuth()

  const deliveryFee = subtotal > 500 ? 0 : 40
  const tax = Math.round(subtotal * 0.18)
  const total = subtotal + deliveryFee + tax

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-16">
          <div className="container mx-auto px-4 text-center">
            <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground mb-6">Looks like you have not added anything to your cart yet.</p>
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
          <h1 className="text-2xl md:text-3xl font-bold mb-8">Shopping Cart ({itemCount} items)</h1>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div key={item.productId} className="flex gap-3 sm:gap-4 p-3 sm:p-4 bg-card rounded-lg border">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden bg-secondary shrink-0">
                    <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm sm:text-base truncate">{item.name}</h3>
                    <p className="text-base sm:text-lg font-bold mt-1">₹{item.price.toLocaleString()}</p>
                    <div className="flex items-center justify-between mt-2 sm:mt-3">
                      <div className="flex items-center border rounded-md">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 sm:h-8 sm:w-8"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-6 sm:w-8 text-center text-sm">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 sm:h-8 sm:w-8"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => removeItem(item.productId)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-4">
                <Button variant="outline" asChild>
                  <Link href="/products">Continue Shopping</Link>
                </Button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-card rounded-lg border p-6 sticky top-24">
                <h2 className="text-lg font-bold mb-4">Order Summary</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{subtotal.toLocaleString()}</span>
                  </div>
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

                {subtotal < 500 && (
                  <p className="text-sm text-muted-foreground mt-4">
                    Add ₹{(500 - subtotal).toLocaleString()} more for free delivery
                  </p>
                )}

                {!authLoading && !user ? (
                  <div className="mt-6 space-y-3">
                    <Button className="w-full gap-2" size="lg" asChild>
                      <Link href="/login?redirect=/checkout">
                        <LogIn className="h-4 w-4" />
                        Login to Checkout
                      </Link>
                    </Button>
                    <p className="text-center text-sm text-muted-foreground">
                      New here?{" "}
                      <Link href="/register?redirect=/checkout" className="text-accent hover:underline">
                        Create an account
                      </Link>
                    </p>
                  </div>
                ) : (
                  <Button className="w-full mt-6 gap-2" size="lg" asChild>
                    <Link href="/checkout">
                      Proceed to Checkout <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )}

                <div className="mt-4 text-center text-sm text-muted-foreground">
                  Secure checkout powered by trusted payment partners
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
