"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { useCart } from "@/lib/cart-context"
import { ArrowLeft, Heart, ShoppingCart, Trash2, Loader2 } from "lucide-react"
import useSWR, { mutate } from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function WishlistPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const { addItem } = useCart()
  const { data, isLoading } = useSWR(user ? "/api/wishlist" : null, fetcher)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/account/wishlist")
    }
  }, [user, authLoading, router])

  const removeFromWishlist = async (productId: string) => {
    try {
      await fetch(`/api/wishlist?productId=${productId}`, { method: "DELETE" })
      mutate("/api/wishlist")
    } catch {
      console.error("Failed to remove from wishlist")
    }
  }

  const addToCart = (product: any) => {
    addItem({
      productId: String(product._id),
      name: product.name,
      price: product.discountPrice || product.price,
      image: product.images?.[0] || "/placeholder.svg",
      quantity: 1,
    })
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

  const products = data?.products || []

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <Button variant="ghost" size="sm" asChild className="mb-6 gap-1 pl-0">
            <Link href="/account">
              <ArrowLeft className="h-4 w-4" />
              Back to Account
            </Link>
          </Button>

          <h1 className="text-2xl md:text-3xl font-bold mb-6">My Wishlist</h1>

          {isLoading ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            </div>
          ) : products.length === 0 ? (
            <div className="bg-card rounded-lg border p-8 text-center">
              <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-lg font-medium mb-2">Your wishlist is empty</h2>
              <p className="text-muted-foreground mb-4">Save items you love for later</p>
              <Button asChild>
                <Link href="/products">Browse Products</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product: any) => (
                <div key={String(product._id)} className="bg-card rounded-lg border overflow-hidden">
                  <Link href={`/products/${product.slug}`}>
                    <div className="relative aspect-square bg-secondary">
                      <Image
                        src={product.images?.[0] || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </Link>
                  <div className="p-4">
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="font-medium truncate hover:text-primary">{product.name}</h3>
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-bold">
                        ₹{(product.discountPrice || product.price).toLocaleString()}
                      </span>
                      {product.discountPrice && (
                        <span className="text-sm text-muted-foreground line-through">
                          ₹{product.price.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        className="flex-1 gap-1"
                        onClick={() => addToCart(product)}
                      >
                        <ShoppingCart className="h-4 w-4" />
                        Add to Cart
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeFromWishlist(String(product._id))}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
