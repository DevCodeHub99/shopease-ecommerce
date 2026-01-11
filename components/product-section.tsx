"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/product-card"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface ProductSectionProps {
  title: string
  queryKey: string
  queryValue: string
  viewAllLink: string
}

export function ProductSection({ title, queryKey, queryValue, viewAllLink }: ProductSectionProps) {
  const { data, isLoading } = useSWR(`/api/products?${queryKey}=${queryValue}&limit=8`, fetcher)

  if (isLoading) {
    return (
      <section className="py-6 md:py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <h2 className="text-xl md:text-2xl font-bold">{title}</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-card rounded-lg overflow-hidden border animate-pulse">
                <div className="aspect-square bg-secondary" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-secondary rounded w-3/4" />
                  <div className="h-4 bg-secondary rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  const products = data?.products || []

  if (products.length === 0) return null

  return (
    <section className="py-6 md:py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h2 className="text-xl md:text-2xl font-bold">{title}</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href={viewAllLink} className="gap-1 text-sm">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {products.map(
            (product: {
              _id: string
              name: string
              slug: string
              price: number
              discountPrice?: number
              images: string[]
              stock: number
              isNew?: boolean
            }) => (
              <ProductCard key={product._id} product={product} />
            ),
          )}
        </div>
      </div>
    </section>
  )
}
