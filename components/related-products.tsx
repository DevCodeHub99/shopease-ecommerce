"use client"

import { useState, useEffect } from "react"
import { ProductCard } from "@/components/product-card"
import { Loader2 } from "lucide-react"

interface Product {
  _id: string
  name: string
  slug: string
  price: number
  discountPrice?: number
  images: string[]
  stock: number
  isNew?: boolean
}

interface RelatedProductsProps {
  category: string
  currentProductId: string
}

export function RelatedProducts({ category, currentProductId }: RelatedProductsProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRelated = async () => {
      try {
        const res = await fetch(`/api/products?category=${category}&limit=5`)
        if (res.ok) {
          const data = await res.json()
          // Filter out current product
          setProducts((data.products || []).filter((p: Product) => p._id !== currentProductId).slice(0, 4))
        }
      } catch (error) {
        console.error("Failed to fetch related products:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchRelated()
  }, [category, currentProductId])

  if (loading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
      </div>
    )
  }

  if (products.length === 0) return null

  return (
    <section className="py-8">
      <h2 className="text-xl font-bold mb-6">You May Also Like</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  )
}
