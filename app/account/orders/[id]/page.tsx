"use client"

import { use, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/lib/auth-context"
import { ChevronLeft, Package, Truck, CheckCircle, Clock, Loader2 } from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => {
  if (res.status === 401) {
    throw new Error("unauthorized")
  }
  return res.json()
})

const statusSteps = [
  { key: "placed", label: "Order Placed", icon: Package },
  { key: "processing", label: "Processing", icon: Clock },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle },
]

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const { data, isLoading, error } = useSWR(user ? `/api/orders/${id}` : null, fetcher)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/account/orders")
    }
  }, [user, authLoading, router])

  // Handle unauthorized error (session expired)
  useEffect(() => {
    if (error?.message === "unauthorized") {
      router.push("/login?redirect=/account/orders")
    }
  }, [error, router])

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-8">
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-secondary rounded w-1/4" />
              <div className="h-64 bg-secondary rounded" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (error || !data?.order) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold mb-4">Order not found</h1>
            <Button asChild>
              <Link href="/account/orders">Back to Orders</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const order = data.order
  const currentStepIndex = statusSteps.findIndex((s) => s.key === order.orderStatus)

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <Button variant="ghost" size="sm" asChild className="mb-6 gap-1 pl-0">
            <Link href="/account/orders">
              <ChevronLeft className="h-4 w-4" />
              Back to Orders
            </Link>
          </Button>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold">Order #{order._id.slice(-8).toUpperCase()}</h1>
              <p className="text-muted-foreground">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
            <Badge
              className={
                order.orderStatus === "delivered"
                  ? "bg-green-100 text-green-700"
                  : order.orderStatus === "cancelled"
                    ? "bg-red-100 text-red-700"
                    : "bg-blue-100 text-blue-700"
              }
            >
              {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
            </Badge>
          </div>

          {/* Order Tracking */}
          {order.orderStatus !== "cancelled" && (
            <div className="bg-card rounded-lg border p-6 mb-6">
              <h2 className="font-bold mb-6">Order Status</h2>
              <div className="flex justify-between">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon
                  const isCompleted = index <= currentStepIndex
                  const isCurrent = index === currentStepIndex
                  return (
                    <div key={step.key} className="flex flex-col items-center flex-1">
                      <div
                        className={`h-10 w-10 rounded-full flex items-center justify-center ${
                          isCompleted ? "bg-accent text-accent-foreground" : "bg-secondary"
                        } ${isCurrent ? "ring-2 ring-accent ring-offset-2" : ""}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <p
                        className={`text-xs mt-2 text-center ${isCompleted ? "font-medium" : "text-muted-foreground"}`}
                      >
                        {step.label}
                      </p>
                    </div>
                  )
                })}
              </div>
              {order.expectedDelivery && (
                <p className="text-sm text-muted-foreground text-center mt-6">
                  Expected delivery: {new Date(order.expectedDelivery).toLocaleDateString()}
                </p>
              )}
            </div>
          )}

          {/* Order Items */}
          <div className="bg-card rounded-lg border p-6 mb-6">
            <h2 className="font-bold mb-4">Items</h2>
            <div className="space-y-4">
              {order.items.map(
                (
                  item: { productId: string; name: string; image: string; quantity: number; price: number },
                  index: number,
                ) => (
                  <div key={index} className="flex gap-4">
                    <div className="relative w-16 h-16 rounded-md overflow-hidden bg-secondary shrink-0">
                      <Image
                        src={item.image || "/placeholder.svg?height=64&width=64&query=product"}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium">₹{(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                ),
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-card rounded-lg border p-6">
              <h2 className="font-bold mb-4">Shipping Address</h2>
              <div className="text-sm space-y-1">
                <p className="font-medium">{order.shippingAddress.name}</p>
                <p>{order.shippingAddress.street}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                </p>
                <p>Phone: {order.shippingAddress.phone}</p>
              </div>
            </div>
            <div className="bg-card rounded-lg border p-6">
              <h2 className="font-bold mb-4">Payment Summary</h2>
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>₹{order.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span>{order.deliveryFee === 0 ? "Free" : `₹${order.deliveryFee}`}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span>₹{order.tax.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>₹{order.total.toLocaleString()}</span>
                </div>
                <div className="pt-2 text-muted-foreground">
                  Payment: {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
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
