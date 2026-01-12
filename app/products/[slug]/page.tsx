"use client"

import { useState, use } from "react"
import Image from "next/image"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/lib/cart-context"
import { ShoppingCart, Check, Minus, Plus, Truck, RefreshCw, ShieldCheck, ChevronLeft } from "lucide-react"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [added, setAdded] = useState(false)
  const { addItem } = useCart()

  const { data, isLoading, error } = useSWR(`/api/products/${slug}`, fetcher)

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-8">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8 animate-pulse">
              <div className="aspect-square bg-secondary rounded-lg" />
              <div className="space-y-4">
                <div className="h-8 bg-secondary rounded w-3/4" />
                <div className="h-6 bg-secondary rounded w-1/4" />
                <div className="h-20 bg-secondary rounded" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (error || !data?.product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-8">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold mb-4">Product not found</h1>
            <Button asChild>
              <Link href="/products">Back to Products</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const product = data.product
  const images = product.images?.length > 0 ? product.images : ["/diverse-products-still-life.png"]

  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0

  const handleAddToCart = () => {
    addItem({
      productId: product._id,
      name: product.name,
      price: product.discountPrice || product.price,
      image: images[0],
      quantity,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="mb-6">
            <Button variant="ghost" size="sm" asChild className="gap-1 pl-0">
              <Link href="/products">
                <ChevronLeft className="h-4 w-4" />
                Back to Products
              </Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            {/* Images */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-secondary">
                <Image
                  src={images[selectedImage] || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                />
                {product.isNew && <Badge className="absolute top-4 left-4 bg-accent text-accent-foreground">New</Badge>}
                {discount > 0 && (
                  <Badge variant="destructive" className="absolute top-4 right-4">
                    {discount}% OFF
                  </Badge>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {images.map((image: string, index: number) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative w-20 h-20 rounded-md overflow-hidden border-2 shrink-0 ${
                        selectedImage === index ? "border-accent" : "border-transparent"
                      }`}
                    >
                      <Image
                        src={image || "/placeholder.svg"}
                        alt={`${product.name} ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1 uppercase tracking-wide">{product.category}</p>
                <h1 className="text-2xl md:text-3xl font-bold">{product.name}</h1>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold">₹{(product.discountPrice || product.price).toLocaleString()}</span>
                {product.discountPrice && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">
                      ₹{product.price.toLocaleString()}
                    </span>
                    <Badge variant="destructive">
                      Save ₹{(product.price - product.discountPrice).toLocaleString()}
                    </Badge>
                  </>
                )}
              </div>

              {/* Stock */}
              <div>
                {product.stock > 10 ? (
                  <p className="text-sm text-green-600 font-medium">In Stock</p>
                ) : product.stock > 0 ? (
                  <p className="text-sm text-orange-600 font-medium">Only {product.stock} left in stock</p>
                ) : (
                  <p className="text-sm text-destructive font-medium">Out of Stock</p>
                )}
              </div>

              <Separator />

              {/* Description */}
              <div>
                <h3 className="font-medium mb-2">Description</h3>
                <p className="text-muted-foreground">{product.shortDescription || product.description}</p>
              </div>

              <Separator />

              {/* Quantity & Add to Cart */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="font-medium">Quantity:</span>
                  <div className="flex items-center border rounded-md">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-12 text-center">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button size="lg" className="flex-1 gap-2" onClick={handleAddToCart} disabled={product.stock === 0}>
                    {added ? (
                      <>
                        <Check className="h-5 w-5" /> Added to Cart
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="h-5 w-5" /> Add to Cart
                      </>
                    )}
                  </Button>
                  <Button size="lg" variant="secondary" asChild>
                    <Link href="/cart">Buy Now</Link>
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Trust Signals */}
              <div className="flex justify-around sm:grid sm:grid-cols-3 gap-2 sm:gap-4 text-center">
                <div className="space-y-1">
                  <Truck className="h-5 w-5 sm:h-6 sm:w-6 mx-auto text-muted-foreground" />
                  <p className="text-[10px] sm:text-xs text-muted-foreground leading-tight">Free Delivery<br className="sm:hidden" /> over ₹500</p>
                </div>
                <div className="space-y-1">
                  <RefreshCw className="h-5 w-5 sm:h-6 sm:w-6 mx-auto text-muted-foreground" />
                  <p className="text-[10px] sm:text-xs text-muted-foreground leading-tight">7 Day<br className="sm:hidden" /> Returns</p>
                </div>
                <div className="space-y-1">
                  <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 mx-auto text-muted-foreground" />
                  <p className="text-[10px] sm:text-xs text-muted-foreground leading-tight">Secure<br className="sm:hidden" /> Payment</p>
                </div>
              </div>
            </div>
          </div>

          {/* Full Description */}
          {product.description && (
            <div className="mt-12">
              <h2 className="text-xl font-bold mb-4">Product Details</h2>
              <div className="prose max-w-none">
                <p className="text-muted-foreground whitespace-pre-wrap">{product.description}</p>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
