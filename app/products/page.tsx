"use client"

import { useSearchParams } from "next/navigation"
import { useState, useEffect, Suspense } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { SlidersHorizontal, X } from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface Category {
  _id: string
  name: string
  slug: string
}

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
]

function ProductsContent() {
  const searchParams = useSearchParams()
  const [category, setCategory] = useState(searchParams.get("category") || "all")
  const [sort, setSort] = useState(searchParams.get("sort") || "newest")
  const [priceRange, setPriceRange] = useState([0, 50000])
  const [search, setSearch] = useState(searchParams.get("search") || "")
  const [page, setPage] = useState(1)
  const [categories, setCategories] = useState<Category[]>([])

  // Fetch categories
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

  const queryParams = new URLSearchParams()
  if (category !== "all") queryParams.set("category", category)
  if (sort) queryParams.set("sort", sort)
  if (search) queryParams.set("search", search)
  if (searchParams.get("featured")) queryParams.set("featured", "true")
  if (searchParams.get("new")) queryParams.set("new", "true")
  queryParams.set("page", page.toString())
  queryParams.set("limit", "12")

  const { data, isLoading } = useSWR(`/api/products?${queryParams.toString()}`, fetcher)

  const products = data?.products || []
  const pagination = data?.pagination || { total: 0, pages: 1 }

  useEffect(() => {
    setPage(1)
  }, [category, sort, search])

  const clearFilters = () => {
    setCategory("all")
    setSort("newest")
    setPriceRange([0, 50000])
    setSearch("")
  }

  const hasFilters = category !== "all" || sort !== "newest" || search

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                {searchParams.get("new")
                  ? "New Arrivals"
                  : searchParams.get("featured")
                    ? "Featured Products"
                    : category !== "all"
                      ? categories.find((c) => c.slug === category)?.name || category
                      : search
                        ? `Search: "${search}"`
                        : "All Products"}
              </h1>
              <p className="text-muted-foreground mt-1">{pagination.total} products found</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Mobile Filters */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="md:hidden bg-transparent">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-6">
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          {categories.map((cat) => (
                            <SelectItem key={cat._id} value={cat.slug}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Price Range</Label>
                      <Slider value={priceRange} onValueChange={setPriceRange} max={50000} step={500} />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>₹{priceRange[0].toLocaleString()}</span>
                        <span>₹{priceRange[1].toLocaleString()}</span>
                      </div>
                    </div>
                    {hasFilters && (
                      <Button variant="outline" onClick={clearFilters} className="w-full bg-transparent">
                        Clear Filters
                      </Button>
                    )}
                  </div>
                </SheetContent>
              </Sheet>

              {/* Desktop Filters */}
              <div className="hidden md:flex items-center gap-3">
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat._id} value={cat.slug}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sort */}
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters */}
          {hasFilters && (
            <div className="flex flex-wrap gap-2 mb-6">
              {category !== "all" && (
                <Button variant="secondary" size="sm" onClick={() => setCategory("all")} className="gap-1">
                  {categories.find((c) => c.slug === category)?.name || category}
                  <X className="h-3 w-3" />
                </Button>
              )}
              {search && (
                <Button variant="secondary" size="sm" onClick={() => setSearch("")} className="gap-1">
                  Search: {search}
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          )}

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-card rounded-lg overflow-hidden border animate-pulse">
                  <div className="aspect-square bg-secondary" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-secondary rounded w-3/4" />
                    <div className="h-4 bg-secondary rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-xl text-muted-foreground mb-4">No products found</p>
              <Button onClick={clearFilters}>Clear Filters</Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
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

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page === 1}>
                    Previous
                  </Button>
                  <span className="flex items-center px-4 text-sm">
                    Page {page} of {pagination.pages}
                  </span>
                  <Button variant="outline" onClick={() => setPage(page + 1)} disabled={page === pagination.pages}>
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProductsContent />
    </Suspense>
  )
}
