"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Banner {
  _id: string
  title: string
  subtitle: string
  description: string
  cta: string
  link: string
  image: string
}

// Fallback banners if none in database
const fallbackBanners: Banner[] = [
  {
    _id: "1",
    title: "Welcome to ShopEase",
    subtitle: "Quality Products",
    description: "Discover amazing products at great prices",
    cta: "Shop Now",
    link: "/products",
    image: "/placeholder.svg?height=400&width=800",
  },
]

export function HeroSlider() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await fetch("/api/banners")
        if (res.ok) {
          const data = await res.json()
          setBanners(data.banners?.length > 0 ? data.banners : fallbackBanners)
        } else {
          setBanners(fallbackBanners)
        }
      } catch {
        setBanners(fallbackBanners)
      } finally {
        setLoading(false)
      }
    }
    fetchBanners()
  }, [])

  useEffect(() => {
    if (banners.length <= 1) return
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [banners.length])

  const goTo = (index: number) => setCurrent(index)
  const prev = () => setCurrent((current - 1 + banners.length) % banners.length)
  const next = () => setCurrent((current + 1) % banners.length)

  if (loading) {
    return (
      <div className="relative h-[280px] md:h-[350px] lg:h-[400px] bg-secondary flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (banners.length === 0) {
    return null
  }

  return (
    <div className="relative overflow-hidden bg-secondary">
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {banners.map((banner) => (
          <div key={banner._id} className="w-full flex-shrink-0">
            <div className="relative h-[280px] md:h-[350px] lg:h-[400px]">
              <Image 
                src={banner.image || "/placeholder.svg?height=400&width=800"} 
                alt={banner.title} 
                fill 
                className="object-cover" 
                priority 
              />
              <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
              <div className="absolute inset-0 flex items-center">
                <div className="container mx-auto px-4">
                  <div className="max-w-lg">
                    {banner.subtitle && (
                      <p className="text-accent font-medium mb-1 text-sm md:text-base">{banner.subtitle}</p>
                    )}
                    <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-2 md:mb-4 text-balance">
                      {banner.title}
                    </h1>
                    {banner.description && (
                      <p className="text-sm md:text-base text-muted-foreground mb-4 md:mb-6 line-clamp-2">
                        {banner.description}
                      </p>
                    )}
                    {banner.cta && banner.link && (
                      <Button size="default" asChild>
                        <Link href={banner.link}>{banner.cta}</Link>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows - only show if multiple banners */}
      {banners.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-card/80 hover:bg-card h-8 w-8 sm:h-10 sm:w-10"
            onClick={prev}
          >
            <ChevronLeft className="h-4 w-4 sm:h-6 sm:w-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-card/80 hover:bg-card h-8 w-8 sm:h-10 sm:w-10"
            onClick={next}
          >
            <ChevronRight className="h-4 w-4 sm:h-6 sm:w-6" />
          </Button>

          {/* Dots */}
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => goTo(index)}
                className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all ${index === current ? "w-4 sm:w-6 bg-accent" : "bg-card/60"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
