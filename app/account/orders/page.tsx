"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { Package, ChevronLeft, ChevronRight } from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const statusColors: Record<string, string> = {
  placed: "bg-blue-100 text-blue-700",
  processing: "bg-yellow-100 text-yellow-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
}

export default function OrdersPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const { data, isLoading } = useSWR(user ? "/api/orders" : null, fetcher)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login?redirect=/account/orders")
    }
  }, [user, loading, router])

  if (loading || !user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-16">
          <div className="container mx-auto px-4 text-center">
            <p>Loading...</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const orders = data?.orders || []

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <Button variant="ghost" size="sm" asChild className="mb-6 gap-1 pl-0">
            <Link href="/account">
              <ChevronLeft className="h-4 w-4" />
              Back to Account
            </Link>
          </Button>

          <h1 className="text-2xl md:text-3xl font-bold mb-8">My Orders</h1>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-card rounded-lg border p-6 animate-pulse">
                  <div className="h-4 bg-secondary rounded w-1/4 mb-4" />
                  <div className="h-4 bg-secondary rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16">
              <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-xl font-bold mb-2">No orders yet</h2>
              <p className="text-muted-foreground mb-6">Start shopping to see your orders here</p>
              <Button asChild>
                <Link href="/products">Start Shopping</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(
                (order: {
                  _id: string
                  createdAt: string
                  total: number
                  orderStatus: string
                  items: { name: string }[]
                  expectedDelivery?: string
                }) => (
                  <Link
                    key={order._id}
                    href={`/account/orders/${order._id}`}
                    className="block bg-card rounded-lg border p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Order #{order._id.slice(-8).toUpperCase()}</p>
                        <p className="font-medium mt-1">
                          {order.items.length} item{order.items.length > 1 ? "s" : ""} - ₹{order.total.toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Placed on {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={statusColors[order.orderStatus] || "bg-secondary"}>
                          {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                        </Badge>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </div>
                  </Link>
                ),
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
