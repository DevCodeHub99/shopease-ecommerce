"use client"

import type React from "react"

import Image from "next/image"
import Link from "next/link"
import { ShoppingCart, Check, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/lib/cart-context"
import { useWishlist } from "@/lib/wishlist-context"
import { useAuth } from "@/lib/auth-context"
import { useState } from "react"

interface ProductCardProps {
  product: {
    _id: string
    name: string
    slug: string
    price: number
    discountPrice?: number
    images: string[]
    stock: number
    isNew?: boolean
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()
  const { user } = useAuth()
  const { isInWishlist, toggleWishlist } = useWishlist()
  const [added, setAdded] = useState(false)

  const inWishlist = isInWishlist(product._id)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    addItem({
      productId: product._id,
      name: product.name,
      price: product.discountPrice || product.price,
      image: product.images[0] || "/diverse-products-still-life.png",
      quantity: 1,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    if (user) {
      toggleWishlist(product._id)
    }
  }

  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0

  return (
    <Link href={`/products/${product.slug}`} className="group">
      <div className="bg-card rounded-lg overflow-hidden border transition-shadow hover:shadow-lg">
        <div className="relative aspect-square bg-secondary">
          <Image
            src={product.images[0] || "/placeholder.svg?height=300&width=300&query=product"}
            alt={product.name}
            fill
            className="object-cover transition-transform group-hover:scale-105"
          />
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isNew && <Badge className="bg-accent text-accent-foreground">New</Badge>}
            {discount > 0 && <Badge variant="destructive">{discount}% OFF</Badge>}
          </div>
          {/* Wishlist button */}
          {user && (
            <Button
              size="icon"
              variant="secondary"
              className="absolute top-2 right-2 h-8 w-8 rounded-full bg-card/80 hover:bg-card"
              onClick={handleWishlistToggle}
            >
              <Heart
                className={`h-4 w-4 ${inWishlist ? "fill-red-500 text-red-500" : ""}`}
              />
            </Button>
          )}
          {/* Stock indicator */}
          {product.stock <= 5 && product.stock > 0 && !user && (
            <Badge variant="outline" className="absolute top-2 right-2 bg-card">
              Only {product.stock} left
            </Badge>
          )}
          {product.stock <= 5 && product.stock > 0 && user && (
            <Badge variant="outline" className="absolute bottom-2 right-2 bg-card">
              Only {product.stock} left
            </Badge>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
              <Badge variant="secondary" className="text-base">
                Out of Stock
              </Badge>
            </div>
          )}
        </div>
        <div className="p-3 sm:p-4">
          <h3 className="font-medium text-sm sm:text-base truncate mb-2 group-hover:text-accent transition-colors" title={product.name}>
            {product.name}
          </h3>
          <div className="flex items-center justify-between gap-1 sm:gap-2">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2 min-w-0">
              <span className="font-bold text-base sm:text-lg truncate">₹{(product.discountPrice || product.price).toLocaleString()}</span>
              {product.discountPrice && (
                <span className="text-xs sm:text-sm text-muted-foreground line-through truncate">₹{product.price.toLocaleString()}</span>
              )}
            </div>
            <Button
              size="icon"
              variant={added ? "default" : "secondary"}
              className="shrink-0 h-8 w-8 sm:h-9 sm:w-9"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </Link>
  )
}
