"use client"

import Link from "next/link"
import Image from "next/image"
import { useRecentlyViewed } from "@/hooks/use-recently-viewed"
import { Clock } from "lucide-react"

export function RecentlyViewed() {
  const { recentProducts } = useRecentlyViewed()

  if (recentProducts.length === 0) return null

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 mb-6">
          <Clock className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-bold">Recently Viewed</h2>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {recentProducts.slice(0, 6).map((product) => (
            <Link
              key={product._id}
              href={`/products/${product.slug}`}
              className="flex-shrink-0 w-40 group"
            >
              <div className="relative aspect-square rounded-lg overflow-hidden bg-secondary mb-2">
                <Image
                  src={product.images[0] || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <h3 className="text-sm font-medium truncate">{product.name}</h3>
              <div className="flex items-center gap-2">
                {product.discountPrice ? (
                  <>
                    <span className="text-sm font-bold">₹{product.discountPrice.toLocaleString()}</span>
                    <span className="text-xs text-muted-foreground line-through">₹{product.price.toLocaleString()}</span>
                  </>
                ) : (
                  <span className="text-sm font-bold">₹{product.price.toLocaleString()}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
