import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { HeroSlider } from "@/components/hero-slider"
import { CategoryGrid } from "@/components/category-grid"
import { ProductSection } from "@/components/product-section"

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSlider />
        <CategoryGrid />
        <ProductSection
          title="Featured Products"
          queryKey="featured"
          queryValue="true"
          viewAllLink="/products?featured=true"
        />
        <ProductSection title="New Arrivals" queryKey="new" queryValue="true" viewAllLink="/products?new=true" />
        <ProductSection
          title="Best Sellers"
          queryKey="sort"
          queryValue="popular"
          viewAllLink="/products?sort=popular"
        />
      </main>
      <Footer />
    </div>
  )
}
