"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { useState, useEffect, Suspense } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { SlidersHorizontal, X, Check, RotateCcw } from "lucide-react"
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
  const router = useRouter()
  const [category, setCategory] = useState(searchParams.get("category") || "all")
  const [sort, setSort] = useState(searchParams.get("sort") || "newest")
  const [priceRange, setPriceRange] = useState([0, 50000])
  const [search, setSearch] = useState(searchParams.get("search") || "")
  const [page, setPage] = useState(1)
  const [categories, setCategories] = useState<Category[]>([])
  const [filterSheetOpen, setFilterSheetOpen] = useState(false)
  
  // Temporary filter states for mobile sheet (apply on button click)
  const [tempCategory, setTempCategory] = useState(category)
  const [tempSort, setTempSort] = useState(sort)
  const [tempPriceRange, setTempPriceRange] = useState(priceRange)
  const [previewCount, setPreviewCount] = useState<number | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)

  // Sync state with URL params when they change
  useEffect(() => {
    setCategory(searchParams.get("category") || "all")
    setSort(searchParams.get("sort") || "newest")
    setSearch(searchParams.get("search") || "")
    setPage(1)
  }, [searchParams])

  // Sync temp states when sheet opens
  useEffect(() => {
    if (filterSheetOpen) {
      setTempCategory(category)
      setTempSort(sort)
      setTempPriceRange(priceRange)
      setPreviewCount(null)
    }
  }, [filterSheetOpen, category, sort, priceRange])

  // Fetch preview count when temp filters change (debounced)
  useEffect(() => {
    if (!filterSheetOpen) return
    
    const timer = setTimeout(async () => {
      setPreviewLoading(true)
      try {
        const previewParams = new URLSearchParams()
        if (tempCategory !== "all") previewParams.set("category", tempCategory)
        if (search) previewParams.set("search", search)
        if (searchParams.get("featured")) previewParams.set("featured", "true")
        if (searchParams.get("new")) previewParams.set("new", "true")
        previewParams.set("minPrice", tempPriceRange[0].toString())
        previewParams.set("maxPrice", tempPriceRange[1].toString())
        previewParams.set("limit", "1") // Only need count, not products
        
        const res = await fetch(`/api/products?${previewParams.toString()}`)
        if (res.ok) {
          const data = await res.json()
          setPreviewCount(data.pagination?.total ?? 0)
        }
      } catch (error) {
        console.error("Preview count error:", error)
      } finally {
        setPreviewLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [filterSheetOpen, tempCategory, tempPriceRange, search, searchParams])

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

  const clearTempFilters = () => {
    setTempCategory("all")
    setTempSort("newest")
    setTempPriceRange([0, 50000])
  }

  const applyFilters = () => {
    setCategory(tempCategory)
    setSort(tempSort)
    setPriceRange(tempPriceRange)
    setFilterSheetOpen(false)
  }

  const hasFilters = category !== "all" || sort !== "newest" || search
  const hasTempFilters = tempCategory !== "all" || tempSort !== "newest"
  
  // Count active filters for badge
  const activeFilterCount = [
    category !== "all",
    sort !== "newest",
    search
  ].filter(Boolean).length

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col gap-4 mb-6 sm:mb-8">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">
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
              <p className="text-sm text-muted-foreground mt-1">{pagination.total} products found</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mobile Filters */}
              <Sheet open={filterSheetOpen} onOpenChange={setFilterSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="md:hidden bg-transparent relative">
                    <SlidersHorizontal className="h-4 w-4 mr-1.5" />
                    Filters
                    {activeFilterCount > 0 && (
                      <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-full sm:w-[400px] p-0 flex flex-col">
                  {/* Header */}
                  <div className="flex items-center justify-between p-4 pt-12 border-b bg-card">
                    <div>
                      <h2 className="text-lg font-semibold">Filters</h2>
                      <p className="text-sm text-muted-foreground">
                        {previewLoading ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-3 w-3 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
                            Counting...
                          </span>
                        ) : (
                          `${previewCount !== null ? previewCount : pagination.total} products`
                        )}
                      </p>
                    </div>
                    {hasTempFilters && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={clearTempFilters}
                        className="text-muted-foreground hover:text-foreground gap-1.5"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Reset
                      </Button>
                    )}
                  </div>

                  {/* Filter Content */}
                  <div className="flex-1 overflow-y-auto">
                    {/* Category Filter */}
                    <div className="p-4 border-b">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Category</p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setTempCategory("all")}
                          className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
                            tempCategory === "all" 
                              ? "bg-primary text-primary-foreground" 
                              : "bg-secondary hover:bg-secondary/80"
                          }`}
                        >
                          All
                        </button>
                        {categories.map((cat) => (
                          <button
                            key={cat._id}
                            onClick={() => setTempCategory(cat.slug)}
                            className={`px-3 py-2 rounded-full text-sm font-medium transition-all ${
                              tempCategory === cat.slug 
                                ? "bg-primary text-primary-foreground" 
                                : "bg-secondary hover:bg-secondary/80"
                            }`}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Sort Filter */}
                    <div className="p-4 border-b">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Sort By</p>
                      <div className="grid grid-cols-2 gap-2">
                        {sortOptions.map((option) => (
                          <button
                            key={option.value}
                            onClick={() => setTempSort(option.value)}
                            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                              tempSort === option.value 
                                ? "border-primary bg-primary/10 text-primary" 
                                : "border-border hover:border-primary/50 hover:bg-secondary"
                            }`}
                          >
                            {tempSort === option.value && <Check className="h-4 w-4" />}
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Price Range */}
                    <div className="p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Price Range</p>
                      <div className="space-y-4">
                        <Slider 
                          value={tempPriceRange} 
                          onValueChange={setTempPriceRange} 
                          max={50000} 
                          step={500}
                          className="py-2"
                        />
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1 bg-secondary rounded-lg px-3 py-2 text-center">
                            <p className="text-xs text-muted-foreground">Min</p>
                            <p className="font-semibold">₹{tempPriceRange[0].toLocaleString()}</p>
                          </div>
                          <div className="text-muted-foreground">—</div>
                          <div className="flex-1 bg-secondary rounded-lg px-3 py-2 text-center">
                            <p className="text-xs text-muted-foreground">Max</p>
                            <p className="font-semibold">₹{tempPriceRange[1].toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer - Apply Button */}
                  <div className="border-t p-4 bg-card">
                    <Button 
                      onClick={applyFilters} 
                      className="w-full h-12 text-base font-semibold"
                      disabled={previewLoading}
                    >
                      {previewLoading ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                          Updating...
                        </span>
                      ) : (
                        `Show ${previewCount !== null ? previewCount : pagination.total} Products`
                      )}
                    </Button>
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
                <SelectTrigger className="w-[130px] sm:w-[160px] text-sm">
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
            <div className="flex flex-wrap gap-2 mb-4 sm:mb-6">
              {category !== "all" && (
                <Button variant="secondary" size="sm" onClick={() => setCategory("all")} className="gap-1 text-xs sm:text-sm h-7 sm:h-8">
                  {categories.find((c) => c.slug === category)?.name || category}
                  <X className="h-3 w-3" />
                </Button>
              )}
              {search && (
                <Button variant="secondary" size="sm" onClick={() => setSearch("")} className="gap-1 text-xs sm:text-sm h-7 sm:h-8">
                  Search: {search}
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          )}

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-card rounded-lg overflow-hidden border animate-pulse">
                  <div className="aspect-square bg-secondary" />
                  <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                    <div className="h-3 sm:h-4 bg-secondary rounded w-3/4" />
                    <div className="h-3 sm:h-4 bg-secondary rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 sm:py-16">
              <p className="text-lg sm:text-xl text-muted-foreground mb-4">No products found</p>
              <Button onClick={clearFilters}>Clear Filters</Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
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
                <div className="flex justify-center items-center gap-2 mt-6 sm:mt-8">
                  <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page === 1}>
                    Previous
                  </Button>
                  <span className="flex items-center px-2 sm:px-4 text-xs sm:text-sm">
                    {page} / {pagination.pages}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page === pagination.pages}>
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
