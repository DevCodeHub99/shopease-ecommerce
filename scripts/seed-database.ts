// Comprehensive Database Seed Script for E-commerce App
// Run: npm run seed
// Covers ALL collections with 5-10 items each demonstrating all features

import { MongoClient } from "mongodb"
import * as dotenv from "dotenv"
import bcrypt from "bcryptjs"

dotenv.config({ path: ".env.local" })

const MONGODB_URI = process.env.MONGODB_URI
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "ecommerce"

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI not found in .env.local")
  process.exit(1)
}

// ============== HELPER FUNCTIONS ==============

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000)
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000)

// ============== CATEGORIES ==============

const categories = [
  { name: "Electronics", slug: "electronics", description: "Smartphones, laptops, gadgets and more", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
  { name: "Fashion", slug: "fashion", description: "Clothing, accessories, and footwear", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
  { name: "Home & Living", slug: "home-living", description: "Furniture, decor, and home essentials", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
  { name: "Beauty", slug: "beauty", description: "Skincare, makeup, and personal care", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
  { name: "Sports", slug: "sports", description: "Sports equipment and fitness gear", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
  { name: "Books", slug: "books", description: "Fiction, non-fiction, and educational books", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
]

// ============== PRODUCTS (30 items - 5 per category) ==============

const products = [
  // Electronics
  { name: "Wireless Bluetooth Headphones", slug: "wireless-bluetooth-headphones", description: "Premium wireless headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio quality.", shortDescription: "Premium ANC headphones with 30hr battery", price: 4999, discountPrice: 3499, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "electronics", stock: 50, featured: true, isNew: true, sales: 150, avgRating: 4.5, reviewCount: 12 },
  { name: "Smart LED TV 55\"", slug: "smart-led-tv-55", description: "55-inch 4K Ultra HD Smart TV with HDR, built-in streaming apps, and voice control.", shortDescription: "55\" 4K Smart TV with HDR", price: 45999, discountPrice: 39999, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "electronics", stock: 20, featured: true, isNew: false, sales: 80, avgRating: 4.8, reviewCount: 8 },
  { name: "Smartphone Pro Max", slug: "smartphone-pro-max", description: "Latest flagship smartphone with 108MP camera, 5G connectivity, and AMOLED display.", shortDescription: "Flagship phone with 108MP camera", price: 79999, discountPrice: undefined, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "electronics", stock: 35, featured: true, isNew: true, sales: 200, avgRating: 4.7, reviewCount: 25 },
  { name: "Laptop Ultra Slim", slug: "laptop-ultra-slim", description: "Ultra-thin laptop with Intel i7, 16GB RAM, 512GB SSD. Perfect for professionals.", shortDescription: "i7 16GB RAM Ultra Slim Laptop", price: 89999, discountPrice: 79999, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "electronics", stock: 15, featured: true, isNew: true, sales: 45, avgRating: 4.6, reviewCount: 15 },
  { name: "Wireless Earbuds Pro", slug: "wireless-earbuds-pro", description: "True wireless earbuds with ANC, 24hr battery with case, IPX5 water resistant.", shortDescription: "TWS earbuds with ANC", price: 2999, discountPrice: 2499, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "electronics", stock: 3, featured: false, isNew: true, sales: 320, avgRating: 4.3, reviewCount: 45 }, // Low stock

  // Fashion
  { name: "Premium Cotton T-Shirt", slug: "premium-cotton-tshirt", description: "Soft, breathable 100% organic cotton t-shirt. Perfect for everyday wear.", shortDescription: "100% organic cotton casual tee", price: 999, discountPrice: 699, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "fashion", stock: 100, featured: false, isNew: true, sales: 500, avgRating: 4.2, reviewCount: 65 },
  { name: "Classic Denim Jeans", slug: "classic-denim-jeans", description: "Timeless denim jeans with comfortable stretch fit. Durable and stylish.", shortDescription: "Stretch fit classic denim", price: 2499, discountPrice: 1899, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "fashion", stock: 75, featured: true, isNew: false, sales: 300, avgRating: 4.4, reviewCount: 38 },
  { name: "Running Sneakers", slug: "running-sneakers", description: "Lightweight running shoes with cushioned sole and breathable mesh upper.", shortDescription: "Lightweight cushioned running shoes", price: 3999, discountPrice: 2999, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "fashion", stock: 60, featured: true, isNew: true, sales: 180, avgRating: 4.6, reviewCount: 22 },
  { name: "Formal Blazer", slug: "formal-blazer", description: "Slim fit formal blazer perfect for office and special occasions.", shortDescription: "Slim fit formal blazer", price: 5999, discountPrice: 4499, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "fashion", stock: 2, featured: false, isNew: false, sales: 85, avgRating: 4.1, reviewCount: 11 }, // Low stock
  { name: "Leather Wallet", slug: "leather-wallet", description: "Genuine leather wallet with multiple card slots and RFID protection.", shortDescription: "Genuine leather RFID wallet", price: 1499, discountPrice: 999, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "fashion", stock: 120, featured: false, isNew: true, sales: 220, avgRating: 4.5, reviewCount: 30 },

  // Home & Living
  { name: "Modern Table Lamp", slug: "modern-table-lamp", description: "Elegant table lamp with adjustable brightness and warm white light.", shortDescription: "Adjustable brightness modern lamp", price: 1499, discountPrice: 1199, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "home-living", stock: 40, featured: false, isNew: true, sales: 90, avgRating: 4.3, reviewCount: 18 },
  { name: "Cozy Throw Blanket", slug: "cozy-throw-blanket", description: "Super soft fleece throw blanket. Perfect for snuggling on the couch.", shortDescription: "Soft fleece throw blanket", price: 999, discountPrice: undefined, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "home-living", stock: 80, featured: true, isNew: false, sales: 150, avgRating: 4.7, reviewCount: 28 },
  { name: "Ceramic Dinner Set", slug: "ceramic-dinner-set", description: "24-piece premium ceramic dinner set. Microwave and dishwasher safe.", shortDescription: "24-piece ceramic dinner set", price: 3999, discountPrice: 2999, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "home-living", stock: 25, featured: true, isNew: false, sales: 65, avgRating: 4.4, reviewCount: 14 },
  { name: "Wall Art Canvas", slug: "wall-art-canvas", description: "Modern abstract wall art canvas. Ready to hang, adds elegance to any room.", shortDescription: "Modern abstract wall canvas", price: 1999, discountPrice: 1499, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "home-living", stock: 50, featured: false, isNew: true, sales: 110, avgRating: 4.2, reviewCount: 9 },
  { name: "Scented Candle Set", slug: "scented-candle-set", description: "Set of 4 premium scented candles. Lavender, vanilla, rose, and ocean breeze.", shortDescription: "4-piece scented candle set", price: 799, discountPrice: 599, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "home-living", stock: 0, featured: false, isNew: false, sales: 180, avgRating: 4.6, reviewCount: 35 }, // Out of stock

  // Beauty
  { name: "Vitamin C Serum", slug: "vitamin-c-serum", description: "Brightening vitamin C serum with hyaluronic acid. Reduces dark spots.", shortDescription: "Brightening serum with HA", price: 899, discountPrice: 699, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "beauty", stock: 100, featured: true, isNew: true, sales: 400, avgRating: 4.8, reviewCount: 52 },
  { name: "Matte Lipstick Set", slug: "matte-lipstick-set", description: "Set of 6 long-lasting matte lipsticks in versatile shades.", shortDescription: "6-piece matte lipstick collection", price: 1299, discountPrice: 999, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "beauty", stock: 55, featured: false, isNew: false, sales: 220, avgRating: 4.3, reviewCount: 28 },
  { name: "Face Moisturizer SPF30", slug: "face-moisturizer-spf30", description: "Daily moisturizer with SPF30 sun protection. Lightweight, non-greasy formula.", shortDescription: "Daily moisturizer with SPF30", price: 699, discountPrice: 549, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "beauty", stock: 80, featured: true, isNew: true, sales: 350, avgRating: 4.5, reviewCount: 42 },
  { name: "Hair Care Kit", slug: "hair-care-kit", description: "Complete hair care kit with shampoo, conditioner, and hair serum.", shortDescription: "Shampoo, conditioner & serum kit", price: 1499, discountPrice: 1199, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "beauty", stock: 45, featured: false, isNew: false, sales: 130, avgRating: 4.1, reviewCount: 16 },
  { name: "Perfume Gift Set", slug: "perfume-gift-set", description: "Luxury perfume gift set with 3 signature fragrances. Long-lasting scent.", shortDescription: "3-piece luxury perfume set", price: 2999, discountPrice: 2499, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "beauty", stock: 35, featured: true, isNew: true, sales: 95, avgRating: 4.7, reviewCount: 19 },

  // Sports
  { name: "Yoga Mat Premium", slug: "yoga-mat-premium", description: "Extra thick eco-friendly yoga mat with non-slip surface.", shortDescription: "Extra thick non-slip yoga mat", price: 1499, discountPrice: 1099, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "sports", stock: 70, featured: true, isNew: true, sales: 130, avgRating: 4.6, reviewCount: 24 },
  { name: "Adjustable Dumbbells", slug: "adjustable-dumbbells", description: "Space-saving adjustable dumbbells from 2.5kg to 24kg.", shortDescription: "2.5-24kg adjustable dumbbells", price: 8999, discountPrice: 7499, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "sports", stock: 25, featured: true, isNew: false, sales: 60, avgRating: 4.8, reviewCount: 12 },
  { name: "Resistance Bands Set", slug: "resistance-bands-set", description: "Set of 5 resistance bands with different strengths. Includes carry bag.", shortDescription: "5-piece resistance bands set", price: 799, discountPrice: 599, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "sports", stock: 100, featured: false, isNew: true, sales: 280, avgRating: 4.4, reviewCount: 38 },
  { name: "Sports Water Bottle", slug: "sports-water-bottle", description: "1L insulated sports water bottle. Keeps drinks cold for 24 hours.", shortDescription: "1L insulated water bottle", price: 599, discountPrice: 449, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "sports", stock: 150, featured: false, isNew: false, sales: 420, avgRating: 4.5, reviewCount: 55 },
  { name: "Fitness Tracker Watch", slug: "fitness-tracker-watch", description: "Smart fitness tracker with heart rate monitor, step counter, and sleep tracking.", shortDescription: "Smart fitness tracker watch", price: 3999, discountPrice: 2999, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "sports", stock: 4, featured: true, isNew: true, sales: 175, avgRating: 4.3, reviewCount: 31 }, // Low stock

  // Books
  { name: "The Art of Productivity", slug: "art-of-productivity", description: "Bestselling guide to mastering productivity and achieving your goals.", shortDescription: "Bestselling productivity guide", price: 499, discountPrice: 399, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "books", stock: 150, featured: true, isNew: true, sales: 350, avgRating: 4.7, reviewCount: 48 },
  { name: "Cooking Masterclass", slug: "cooking-masterclass", description: "Comprehensive cookbook with 200+ recipes from around the world.", shortDescription: "200+ global recipes cookbook", price: 799, discountPrice: undefined, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "books", stock: 90, featured: false, isNew: false, sales: 180, avgRating: 4.4, reviewCount: 22 },
  { name: "JavaScript Complete Guide", slug: "javascript-complete-guide", description: "Complete JavaScript programming guide from beginner to advanced.", shortDescription: "JS beginner to advanced guide", price: 899, discountPrice: 699, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "books", stock: 60, featured: true, isNew: true, sales: 240, avgRating: 4.9, reviewCount: 35 },
  { name: "Mystery Novel Collection", slug: "mystery-novel-collection", description: "Box set of 5 bestselling mystery novels. Perfect for thriller lovers.", shortDescription: "5-book mystery box set", price: 1499, discountPrice: 1199, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "books", stock: 40, featured: false, isNew: false, sales: 95, avgRating: 4.5, reviewCount: 17 },
  { name: "Self-Help Bundle", slug: "self-help-bundle", description: "Collection of 3 life-changing self-help books on mindset and success.", shortDescription: "3-book self-help collection", price: 999, discountPrice: 799, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"], category: "books", stock: 70, featured: true, isNew: true, sales: 210, avgRating: 4.6, reviewCount: 29 },
]


// ============== USERS (10 users with various states) ==============

const users = [
  // Admin
  { name: "Admin User", email: "admin@shopease.com", password: "Admin@123", role: "admin", isVerified: true, accountStatus: "active" },

  // Active verified users
  { name: "Test User", email: "test@example.com", password: "Test@123", role: "user", isVerified: true, accountStatus: "active", twoFactorEnabled: false },
  { name: "John Doe", email: "john@example.com", password: "John@123", role: "user", isVerified: true, accountStatus: "active", twoFactorEnabled: true },
  { name: "Priya Sharma", email: "priya@example.com", password: "Priya@123", role: "user", isVerified: true, accountStatus: "active", twoFactorEnabled: false },
  { name: "Rahul Kumar", email: "rahul@example.com", password: "Rahul@123", role: "user", isVerified: true, accountStatus: "active", twoFactorEnabled: true },

  // Unverified user (cannot use OTP login)
  { name: "New User", email: "newuser@example.com", password: "NewUser@123", role: "user", isVerified: false, accountStatus: "active" },

  // Suspended user
  { name: "Suspended User", email: "suspended@example.com", password: "Suspended@123", role: "user", isVerified: true, accountStatus: "suspended", suspendedReason: "Multiple policy violations", suspendedAt: daysAgo(5) },

  // Blocked user
  { name: "Blocked User", email: "blocked@example.com", password: "Blocked@123", role: "user", isVerified: true, accountStatus: "blocked", blockedReason: "Fraudulent activity detected", blockedAt: daysAgo(10) },

  // Deleted user (soft deleted)
  { name: "Deleted User", email: "deleted@example.com", password: "Deleted@123", role: "user", isVerified: true, accountStatus: "deleted", isDeleted: true, deletedAt: daysAgo(15), deletionReason: "User requested deletion", deletionType: "self" },

  // Admin-deleted user
  { name: "Banned User", email: "banned@example.com", password: "Banned@123", role: "user", isVerified: true, accountStatus: "deleted", isDeleted: true, deletedAt: daysAgo(20), deletionReason: "Repeated spam and abuse", deletionType: "admin" },
]

// ============== BANNERS (6 banners) ==============

const banners = [
  {
    title: "Summer Sale",
    subtitle: "Up to 50% Off",
    description: "Beat the heat with our hottest deals on electronics, fashion, and more!",
    cta: "Shop Now",
    link: "/products?featured=true",
    linkType: "featured",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=400&fit=crop",
    isActive: true,
    order: 1,
  },
  {
    title: "New Arrivals",
    subtitle: "Fresh Styles Just In",
    description: "Discover the latest trends in fashion and accessories.",
    cta: "Explore",
    link: "/products?new=true",
    linkType: "new-arrivals",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=400&fit=crop",
    isActive: true,
    order: 2,
  },
  {
    title: "Electronics Week",
    subtitle: "Tech Deals You Can't Miss",
    description: "Upgrade your gadgets with exclusive discounts on smartphones, laptops, and more.",
    cta: "View Deals",
    link: "/products?category=electronics",
    linkType: "category-electronics",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=400&fit=crop",
    isActive: true,
    order: 3,
  },
  {
    title: "Beauty Essentials",
    subtitle: "Glow Up This Season",
    description: "Premium skincare and makeup at unbeatable prices.",
    cta: "Shop Beauty",
    link: "/products?category=beauty",
    linkType: "category-beauty",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=400&fit=crop",
    isActive: true,
    order: 4,
  },
  {
    title: "Fitness Goals",
    subtitle: "Get Fit, Stay Strong",
    description: "Everything you need for your fitness journey.",
    cta: "Shop Sports",
    link: "/products?category=sports",
    linkType: "category-sports",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=400&fit=crop",
    isActive: false, // Inactive banner
    order: 5,
  },
  {
    title: "Contact Us",
    subtitle: "We're Here to Help",
    description: "Have questions? Reach out to our support team.",
    cta: "Get in Touch",
    link: "/contact",
    linkType: "contact",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=400&fit=crop",
    isActive: true,
    order: 6,
  },
]

// ============== COUPONS (8 coupons) ==============

const coupons = [
  {
    code: "WELCOME10",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 500,
    maxUses: 1000,
    usedCount: 245,
    expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
    isActive: true,
  },
  {
    code: "FLAT200",
    discountType: "fixed",
    discountValue: 200,
    minOrderAmount: 1500,
    maxUses: 500,
    usedCount: 123,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    isActive: true,
  },
  {
    code: "SUMMER25",
    discountType: "percentage",
    discountValue: 25,
    minOrderAmount: 2000,
    maxUses: 200,
    usedCount: 89,
    expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
    isActive: true,
  },
  {
    code: "FREESHIP",
    discountType: "fixed",
    discountValue: 99,
    minOrderAmount: 999,
    maxUses: 0, // Unlimited
    usedCount: 567,
    expiresAt: null, // No expiry
    isActive: true,
  },
  {
    code: "VIP50",
    discountType: "percentage",
    discountValue: 50,
    minOrderAmount: 5000,
    maxUses: 50,
    usedCount: 48,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    isActive: true,
  },
  {
    code: "EXPIRED20",
    discountType: "percentage",
    discountValue: 20,
    minOrderAmount: 1000,
    maxUses: 100,
    usedCount: 100, // Fully used
    expiresAt: daysAgo(5), // Expired
    isActive: false,
  },
  {
    code: "NEWYEAR30",
    discountType: "percentage",
    discountValue: 30,
    minOrderAmount: 3000,
    maxUses: 300,
    usedCount: 156,
    expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    isActive: true,
  },
  {
    code: "FLASH500",
    discountType: "fixed",
    discountValue: 500,
    minOrderAmount: 4000,
    maxUses: 100,
    usedCount: 34,
    expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days - urgent
    isActive: true,
  },
]


// ============== ADDRESSES (will be created per user) ==============

const createAddresses = (userId: string) => [
  {
    userId,
    label: "home",
    fullName: "Test User",
    phone: "9876543210",
    address: "123 Main Street, Apartment 4B",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001",
    isDefault: true,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(30),
  },
  {
    userId,
    label: "work",
    fullName: "Test User",
    phone: "9876543211",
    address: "456 Business Park, Tower A, Floor 5",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400051",
    isDefault: false,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(20),
  },
  {
    userId,
    label: "other",
    fullName: "Test User (Parents)",
    phone: "9876543212",
    address: "789 Residential Colony, House No. 12",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
    isDefault: false,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(10),
  },
]

// ============== ORDERS (10 orders with various statuses) ==============

const createOrders = (userMap: Map<string, { id: string; name: string; email: string }>) => {
  const testUser = userMap.get("test@example.com")!
  const johnUser = userMap.get("john@example.com")!
  const priyaUser = userMap.get("priya@example.com")!
  const rahulUser = userMap.get("rahul@example.com")!
  const deletedUser = userMap.get("deleted@example.com")!

  return [
    // Delivered orders
    {
      userId: testUser.id,
      userName: testUser.name,
      userEmail: testUser.email,
      items: [
        { productId: "placeholder", name: "Wireless Bluetooth Headphones", price: 3499, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
        { productId: "placeholder", name: "Premium Cotton T-Shirt", price: 699, quantity: 2, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 4897,
      shipping: 0,
      discount: 0,
      tax: 881,
      total: 5778,
      orderStatus: "delivered",
      paymentMethod: "cod",
      paymentStatus: "paid",
      shippingAddress: { fullName: testUser.name, phone: "9876543210", address: "123 Main Street", city: "Mumbai", state: "Maharashtra", pincode: "400001" },
      deliveredAt: daysAgo(2),
      createdAt: daysAgo(10),
      updatedAt: daysAgo(2),
    },
    {
      userId: johnUser.id,
      userName: johnUser.name,
      userEmail: johnUser.email,
      items: [
        { productId: "placeholder", name: "Laptop Ultra Slim", price: 79999, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 79999,
      shipping: 0,
      discount: 7999,
      couponCode: "WELCOME10",
      tax: 12960,
      total: 84960,
      orderStatus: "delivered",
      paymentMethod: "online",
      paymentStatus: "paid",
      shippingAddress: { fullName: johnUser.name, phone: "9876543213", address: "456 Tech Park", city: "Bangalore", state: "Karnataka", pincode: "560001" },
      deliveredAt: daysAgo(5),
      createdAt: daysAgo(15),
      updatedAt: daysAgo(5),
    },

    // Shipped orders
    {
      userId: priyaUser.id,
      userName: priyaUser.name,
      userEmail: priyaUser.email,
      items: [
        { productId: "placeholder", name: "Vitamin C Serum", price: 699, quantity: 2, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
        { productId: "placeholder", name: "Face Moisturizer SPF30", price: 549, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 1947,
      shipping: 50,
      discount: 0,
      tax: 350,
      total: 2347,
      orderStatus: "shipped",
      paymentMethod: "online",
      paymentStatus: "paid",
      trackingNumber: "TRACK123456789",
      shippingAddress: { fullName: priyaUser.name, phone: "9876543214", address: "789 Beauty Lane", city: "Delhi", state: "Delhi", pincode: "110001" },
      shippedAt: daysAgo(1),
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
    },

    // Processing orders
    {
      userId: testUser.id,
      userName: testUser.name,
      userEmail: testUser.email,
      items: [
        { productId: "placeholder", name: "Yoga Mat Premium", price: 1099, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
        { productId: "placeholder", name: "Resistance Bands Set", price: 599, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 1698,
      shipping: 50,
      discount: 200,
      couponCode: "FLAT200",
      tax: 278,
      total: 1826,
      orderStatus: "processing",
      paymentMethod: "online",
      paymentStatus: "paid",
      shippingAddress: { fullName: testUser.name, phone: "9876543210", address: "123 Main Street", city: "Mumbai", state: "Maharashtra", pincode: "400001" },
      createdAt: daysAgo(1),
      updatedAt: hoursAgo(12),
    },

    // Placed orders (pending)
    {
      userId: rahulUser.id,
      userName: rahulUser.name,
      userEmail: rahulUser.email,
      items: [
        { productId: "placeholder", name: "Adjustable Dumbbells", price: 7499, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
        { productId: "placeholder", name: "Sports Water Bottle", price: 449, quantity: 2, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 8397,
      shipping: 0,
      discount: 0,
      tax: 1511,
      total: 9908,
      orderStatus: "placed",
      paymentMethod: "cod",
      paymentStatus: "pending",
      shippingAddress: { fullName: rahulUser.name, phone: "9876543215", address: "321 Fitness Road", city: "Chennai", state: "Tamil Nadu", pincode: "600001" },
      createdAt: hoursAgo(6),
      updatedAt: hoursAgo(6),
    },
    {
      userId: johnUser.id,
      userName: johnUser.name,
      userEmail: johnUser.email,
      items: [
        { productId: "placeholder", name: "JavaScript Complete Guide", price: 699, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
        { productId: "placeholder", name: "The Art of Productivity", price: 399, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 1098,
      shipping: 50,
      discount: 0,
      tax: 197,
      total: 1345,
      orderStatus: "placed",
      paymentMethod: "online",
      paymentStatus: "paid",
      shippingAddress: { fullName: johnUser.name, phone: "9876543213", address: "456 Tech Park", city: "Bangalore", state: "Karnataka", pincode: "560001" },
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(2),
    },

    // Cancelled order
    {
      userId: priyaUser.id,
      userName: priyaUser.name,
      userEmail: priyaUser.email,
      items: [
        { productId: "placeholder", name: "Perfume Gift Set", price: 2499, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 2499,
      shipping: 0,
      discount: 0,
      tax: 450,
      total: 2949,
      orderStatus: "cancelled",
      paymentMethod: "online",
      paymentStatus: "refunded",
      cancellationReason: "Changed my mind",
      cancelledAt: daysAgo(3),
      shippingAddress: { fullName: priyaUser.name, phone: "9876543214", address: "789 Beauty Lane", city: "Delhi", state: "Delhi", pincode: "110001" },
      createdAt: daysAgo(7),
      updatedAt: daysAgo(3),
    },

    // Order from deleted user (shows user tracking works)
    {
      userId: deletedUser.id,
      userName: deletedUser.name,
      userEmail: deletedUser.email,
      items: [
        { productId: "placeholder", name: "Smart LED TV 55\"", price: 39999, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 39999,
      shipping: 0,
      discount: 3999,
      couponCode: "WELCOME10",
      tax: 6480,
      total: 42480,
      orderStatus: "delivered",
      paymentMethod: "online",
      paymentStatus: "paid",
      shippingAddress: { fullName: deletedUser.name, phone: "9876543216", address: "999 Old Address", city: "Hyderabad", state: "Telangana", pincode: "500001" },
      deliveredAt: daysAgo(25),
      createdAt: daysAgo(30),
      updatedAt: daysAgo(25),
    },

    // High value order
    {
      userId: rahulUser.id,
      userName: rahulUser.name,
      userEmail: rahulUser.email,
      items: [
        { productId: "placeholder", name: "Smartphone Pro Max", price: 79999, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
        { productId: "placeholder", name: "Wireless Earbuds Pro", price: 2499, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 82498,
      shipping: 0,
      discount: 500,
      couponCode: "FLASH500",
      tax: 14760,
      total: 96758,
      orderStatus: "delivered",
      paymentMethod: "online",
      paymentStatus: "paid",
      shippingAddress: { fullName: rahulUser.name, phone: "9876543215", address: "321 Fitness Road", city: "Chennai", state: "Tamil Nadu", pincode: "600001" },
      deliveredAt: daysAgo(8),
      createdAt: daysAgo(12),
      updatedAt: daysAgo(8),
    },

    // Today's order
    {
      userId: testUser.id,
      userName: testUser.name,
      userEmail: testUser.email,
      items: [
        { productId: "placeholder", name: "Cozy Throw Blanket", price: 999, quantity: 1, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
        { productId: "placeholder", name: "Scented Candle Set", price: 599, quantity: 2, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop" },
      ],
      subtotal: 2197,
      shipping: 50,
      discount: 219,
      couponCode: "WELCOME10",
      tax: 365,
      total: 2393,
      orderStatus: "placed",
      paymentMethod: "cod",
      paymentStatus: "pending",
      shippingAddress: { fullName: testUser.name, phone: "9876543210", address: "123 Main Street", city: "Mumbai", state: "Maharashtra", pincode: "400001" },
      createdAt: hoursAgo(1),
      updatedAt: hoursAgo(1),
    },
  ]
}


// ============== REVIEWS (10 reviews with various features) ==============

const createReviews = (productMap: Map<string, string>, userMap: Map<string, { id: string; name: string }>) => {
  const testUser = userMap.get("test@example.com")!
  const johnUser = userMap.get("john@example.com")!
  const priyaUser = userMap.get("priya@example.com")!
  const rahulUser = userMap.get("rahul@example.com")!

  return [
    // Headphones reviews
    {
      productId: productMap.get("wireless-bluetooth-headphones"),
      userId: testUser.id,
      userName: testUser.name,
      rating: 5,
      title: "Best headphones I've ever owned!",
      comment: "The noise cancellation is incredible. I use these for work calls and music, and the sound quality is crystal clear. Battery lasts forever. Highly recommend!",
      images: ["/reviews/headphones-1.jpg", "/reviews/headphones-2.jpg"],
      isVerifiedPurchase: true,
      helpful: 24,
      helpfulVotes: ["user1", "user2", "user3"],
      createdAt: daysAgo(8),
      updatedAt: daysAgo(8),
    },
    {
      productId: productMap.get("wireless-bluetooth-headphones"),
      userId: johnUser.id,
      userName: johnUser.name,
      rating: 4,
      title: "Great sound, slightly tight fit",
      comment: "Sound quality is amazing and ANC works well. Only complaint is they feel a bit tight after wearing for 3+ hours. Otherwise perfect for the price.",
      images: [],
      isVerifiedPurchase: true,
      helpful: 12,
      helpfulVotes: ["user4", "user5"],
      createdAt: daysAgo(15),
      updatedAt: daysAgo(15),
    },

    // Laptop review
    {
      productId: productMap.get("laptop-ultra-slim"),
      userId: johnUser.id,
      userName: johnUser.name,
      rating: 5,
      title: "Perfect for developers",
      comment: "This laptop handles everything I throw at it - Docker, multiple IDEs, Chrome with 50 tabs. The slim design makes it easy to carry. Best purchase this year!",
      images: ["/reviews/laptop-1.jpg"],
      isVerifiedPurchase: true,
      helpful: 45,
      helpfulVotes: ["user1", "user2", "user3", "user4", "user5"],
      createdAt: daysAgo(10),
      updatedAt: daysAgo(10),
    },

    // Beauty product reviews
    {
      productId: productMap.get("vitamin-c-serum"),
      userId: priyaUser.id,
      userName: priyaUser.name,
      rating: 5,
      title: "Visible results in 2 weeks!",
      comment: "My dark spots have significantly faded after using this serum for just 2 weeks. The texture is lightweight and absorbs quickly. Will definitely repurchase!",
      images: ["/reviews/serum-before.jpg", "/reviews/serum-after.jpg"],
      isVerifiedPurchase: true,
      helpful: 67,
      helpfulVotes: ["user1", "user2", "user3", "user4", "user5", "user6"],
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
    {
      productId: productMap.get("vitamin-c-serum"),
      userId: testUser.id,
      userName: testUser.name,
      rating: 4,
      title: "Good serum, slight tingling",
      comment: "Works well for brightening but I experienced slight tingling initially. Went away after a few uses. Results are good overall.",
      images: [],
      isVerifiedPurchase: false, // Not verified purchase
      helpful: 8,
      helpfulVotes: [],
      createdAt: daysAgo(20),
      updatedAt: daysAgo(20),
    },

    // Sports product review
    {
      productId: productMap.get("yoga-mat-premium"),
      userId: rahulUser.id,
      userName: rahulUser.name,
      rating: 5,
      title: "Non-slip and comfortable",
      comment: "Finally a yoga mat that doesn't slip during hot yoga! The thickness is perfect - cushions my knees without being too squishy. Great quality for the price.",
      images: ["/reviews/yoga-mat-1.jpg"],
      isVerifiedPurchase: true,
      helpful: 19,
      helpfulVotes: ["user1", "user2"],
      createdAt: daysAgo(12),
      updatedAt: daysAgo(12),
    },

    // Book review
    {
      productId: productMap.get("javascript-complete-guide"),
      userId: johnUser.id,
      userName: johnUser.name,
      rating: 5,
      title: "Best JS book for beginners to advanced",
      comment: "Covers everything from basics to advanced concepts like closures, prototypes, and async/await. Clear explanations with practical examples. A must-have for any JS developer!",
      images: [],
      isVerifiedPurchase: true,
      helpful: 89,
      helpfulVotes: ["user1", "user2", "user3", "user4", "user5", "user6", "user7"],
      createdAt: daysAgo(25),
      updatedAt: daysAgo(25),
    },

    // Low rating review
    {
      productId: productMap.get("formal-blazer"),
      userId: testUser.id,
      userName: testUser.name,
      rating: 2,
      title: "Sizing is off",
      comment: "The blazer looks good in photos but the sizing runs very small. I ordered my usual size and it was too tight. Had to return. Quality seems okay though.",
      images: [],
      isVerifiedPurchase: true,
      helpful: 34,
      helpfulVotes: ["user1", "user2", "user3"],
      createdAt: daysAgo(18),
      updatedAt: daysAgo(18),
    },

    // Medium rating review
    {
      productId: productMap.get("smart-led-tv-55"),
      userId: rahulUser.id,
      userName: rahulUser.name,
      rating: 4,
      title: "Great picture, average sound",
      comment: "The 4K picture quality is stunning and the smart features work well. However, the built-in speakers are just average - you'll want a soundbar. Overall good value.",
      images: ["/reviews/tv-1.jpg"],
      isVerifiedPurchase: true,
      helpful: 28,
      helpfulVotes: ["user1", "user2"],
      createdAt: daysAgo(30),
      updatedAt: daysAgo(30),
    },

    // Recent review
    {
      productId: productMap.get("running-sneakers"),
      userId: priyaUser.id,
      userName: priyaUser.name,
      rating: 5,
      title: "Super comfortable for daily runs",
      comment: "These sneakers are incredibly lightweight and the cushioning is perfect. I've been running 5km daily and my feet feel great. The breathable mesh keeps them cool too!",
      images: ["/reviews/sneakers-1.jpg", "/reviews/sneakers-2.jpg"],
      isVerifiedPurchase: true,
      helpful: 5,
      helpfulVotes: [],
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
  ]
}

// ============== LOGIN ACTIVITY (sample entries) ==============

const createLoginActivity = (userMap: Map<string, { id: string }>) => {
  const testUser = userMap.get("test@example.com")!
  const johnUser = userMap.get("john@example.com")!

  return [
    {
      userId: testUser.id,
      fingerprint: `${testUser.id}-Desktop-Chrome-Windows-127.0.0.1`,
      device: "Desktop",
      browser: "Chrome",
      os: "Windows",
      ip: "127.0.0.1",
      location: "Local Device",
      sessionToken: "abc123xyz",
      loginCount: 15,
      firstLoginAt: daysAgo(30),
      lastLoginAt: hoursAgo(2),
    },
    {
      userId: testUser.id,
      fingerprint: `${testUser.id}-Mobile-Chrome-Android-192.168.1.100`,
      device: "Mobile",
      browser: "Chrome",
      os: "Android",
      ip: "192.168.1.100",
      location: "Local Device",
      sessionToken: "def456uvw",
      loginCount: 8,
      firstLoginAt: daysAgo(20),
      lastLoginAt: daysAgo(1),
    },
    {
      userId: johnUser.id,
      fingerprint: `${johnUser.id}-Desktop-Firefox-macOS-127.0.0.1`,
      device: "Desktop",
      browser: "Firefox",
      os: "macOS",
      ip: "127.0.0.1",
      location: "Local Device",
      sessionToken: "ghi789rst",
      loginCount: 22,
      firstLoginAt: daysAgo(45),
      lastLoginAt: hoursAgo(5),
    },
    {
      userId: johnUser.id,
      fingerprint: `${johnUser.id}-Tablet-Safari-iOS-192.168.1.101`,
      device: "Tablet",
      browser: "Safari",
      os: "iOS",
      ip: "192.168.1.101",
      location: "Local Device",
      sessionToken: "jkl012mno",
      loginCount: 5,
      firstLoginAt: daysAgo(10),
      lastLoginAt: daysAgo(3),
    },
  ]
}

// ============== BLOCKED EMAILS (from deleted accounts) ==============

const blockedEmails = [
  {
    email: "deleted@example.com",
    reason: "Account self-deleted",
    originalUserName: "Deleted User",
    blockedAt: daysAgo(15),
    blockedBy: "self",
  },
  {
    email: "banned@example.com",
    reason: "Repeated spam and abuse",
    originalUserName: "Banned User",
    blockedAt: daysAgo(20),
    blockedBy: "admin",
  },
  {
    email: "spammer@fake.com",
    reason: "Spam account creation attempt",
    originalUserName: "Spammer Account",
    blockedAt: daysAgo(60),
    blockedBy: "admin",
  },
  {
    email: "fraud@scam.com",
    reason: "Fraudulent payment attempts",
    originalUserName: "Fraud Account",
    blockedAt: daysAgo(90),
    blockedBy: "admin",
  },
  {
    email: "abuser@test.com",
    reason: "Abusive behavior towards support",
    originalUserName: "Abusive User",
    blockedAt: daysAgo(45),
    blockedBy: "admin",
  },
]

// ============== CONTACT MESSAGES (6 messages) ==============

const contactMessages = [
  {
    name: "Amit Patel",
    email: "amit@gmail.com",
    subject: "Order Delivery Query",
    message: "Hi, I placed an order 3 days ago but haven't received any shipping update. Order ID: #12345. Can you please check the status?",
    status: "new",
    createdAt: hoursAgo(4),
  },
  {
    name: "Sneha Reddy",
    email: "sneha.r@yahoo.com",
    subject: "Return Request",
    message: "I received a damaged product (Ceramic Dinner Set). I would like to initiate a return and get a replacement. Please guide me through the process.",
    status: "new",
    createdAt: hoursAgo(12),
  },
  {
    name: "Vikram Singh",
    email: "vikram.singh@outlook.com",
    subject: "Bulk Order Inquiry",
    message: "We are a corporate company looking to purchase 50 units of the Fitness Tracker Watch for our employees. Do you offer bulk discounts? Please share the details.",
    status: "read",
    createdAt: daysAgo(2),
  },
  {
    name: "Meera Joshi",
    email: "meera.j@gmail.com",
    subject: "Product Availability",
    message: "The Scented Candle Set shows out of stock. When will it be available again? I need it for a gift.",
    status: "replied",
    repliedAt: daysAgo(1),
    createdAt: daysAgo(3),
  },
  {
    name: "Rajesh Kumar",
    email: "rajesh.k@company.com",
    subject: "Partnership Opportunity",
    message: "Hello, I represent a retail chain and we're interested in partnering with ShopEase for distribution. Would love to discuss this further. Please contact me at your earliest convenience.",
    status: "read",
    createdAt: daysAgo(5),
  },
  {
    name: "Anonymous",
    email: "feedback@temp.com",
    subject: "Website Feedback",
    message: "Great website! The checkout process is smooth and delivery was fast. Just a suggestion - it would be nice to have a wishlist feature. Keep up the good work!",
    status: "archived",
    createdAt: daysAgo(10),
  },
]


// ============== SEED FUNCTION ==============

async function seedDatabase() {
  const client = new MongoClient(MONGODB_URI as string)

  try {
    await client.connect()
    console.log("✅ Connected to MongoDB\n")

    const db = client.db(MONGODB_DB_NAME)

    // Clear all collections
    console.log("🗑️  Clearing existing data...")
    const collections = [
      "categories", "products", "users", "orders", "banners",
      "coupons", "reviews", "addresses", "loginActivity",
      "blockedEmails", "contactMessages"
    ]
    for (const col of collections) {
      await db.collection(col).deleteMany({})
    }
    console.log("   Done!\n")

    // ========== SEED CATEGORIES ==========
    console.log("📁 Seeding categories...")
    await db.collection("categories").insertMany(categories)
    console.log(`   ✅ ${categories.length} categories added`)

    // ========== SEED PRODUCTS ==========
    console.log("📦 Seeding products...")
    const productsWithDates = products.map(p => ({
      ...p,
      createdAt: new Date(),
      updatedAt: new Date(),
    }))
    const insertedProducts = await db.collection("products").insertMany(productsWithDates)

    // Create product slug -> id map
    const productMap = new Map<string, string>()
    const productDocs = await db.collection("products").find({}).toArray()
    productDocs.forEach(p => productMap.set(p.slug, p._id.toString()))
    console.log(`   ✅ ${products.length} products added`)

    // ========== SEED USERS ==========
    console.log("👤 Seeding users...")
    const usersWithHash = await Promise.all(
      users.map(async (u) => ({
        name: u.name,
        email: u.email,
        password: await bcrypt.hash(u.password, 10),
        role: u.role,
        isVerified: u.isVerified,
        accountStatus: u.accountStatus || "active",
        twoFactorEnabled: u.twoFactorEnabled || false,
        isDeleted: u.isDeleted || false,
        deletedAt: u.deletedAt,
        deletionReason: u.deletionReason,
        deletionType: u.deletionType,
        suspendedReason: u.suspendedReason,
        suspendedAt: u.suspendedAt,
        blockedReason: u.blockedReason,
        blockedAt: u.blockedAt,
        createdAt: daysAgo(Math.floor(Math.random() * 60) + 30), // Random 30-90 days ago
        updatedAt: new Date(),
      }))
    )
    await db.collection("users").insertMany(usersWithHash)

    // Create user email -> {id, name} map
    const userMap = new Map<string, { id: string; name: string; email: string }>()
    const userDocs = await db.collection("users").find({}).toArray()
    userDocs.forEach(u => userMap.set(u.email, { id: u._id.toString(), name: u.name, email: u.email }))
    console.log(`   ✅ ${users.length} users added`)

    // ========== SEED BANNERS ==========
    console.log("🖼️  Seeding banners...")
    const bannersWithDates = banners.map(b => ({
      ...b,
      createdAt: new Date(),
      updatedAt: new Date(),
    }))
    await db.collection("banners").insertMany(bannersWithDates)
    console.log(`   ✅ ${banners.length} banners added`)

    // ========== SEED COUPONS ==========
    console.log("🎟️  Seeding coupons...")
    const couponsWithDates = coupons.map(c => ({
      ...c,
      createdAt: new Date(),
    }))
    await db.collection("coupons").insertMany(couponsWithDates)
    console.log(`   ✅ ${coupons.length} coupons added`)

    // ========== SEED ADDRESSES ==========
    console.log("📍 Seeding addresses...")
    const testUserId = userMap.get("test@example.com")!.id
    const addresses = createAddresses(testUserId)
    await db.collection("addresses").insertMany(addresses)
    console.log(`   ✅ ${addresses.length} addresses added`)

    // ========== SEED ORDERS ==========
    console.log("🛒 Seeding orders...")
    const orders = createOrders(userMap)
    await db.collection("orders").insertMany(orders)
    console.log(`   ✅ ${orders.length} orders added`)

    // ========== SEED REVIEWS ==========
    console.log("⭐ Seeding reviews...")
    const reviews = createReviews(productMap, userMap)
    await db.collection("reviews").insertMany(reviews)
    console.log(`   ✅ ${reviews.length} reviews added`)

    // ========== SEED LOGIN ACTIVITY ==========
    console.log("🔐 Seeding login activity...")
    const loginActivities = createLoginActivity(userMap)
    await db.collection("loginActivity").insertMany(loginActivities)
    console.log(`   ✅ ${loginActivities.length} login activities added`)

    // ========== SEED BLOCKED EMAILS ==========
    console.log("🚫 Seeding blocked emails...")
    await db.collection("blockedEmails").insertMany(blockedEmails)
    console.log(`   ✅ ${blockedEmails.length} blocked emails added`)

    // ========== SEED CONTACT MESSAGES ==========
    console.log("📧 Seeding contact messages...")
    await db.collection("contactMessages").insertMany(contactMessages)
    console.log(`   ✅ ${contactMessages.length} contact messages added`)

    // ========== CREATE INDEXES ==========
    console.log("\n🔍 Creating indexes...")
    await db.collection("products").createIndex({ slug: 1 }, { unique: true })
    await db.collection("products").createIndex({ category: 1 })
    await db.collection("products").createIndex({ featured: 1 })
    await db.collection("products").createIndex({ isNew: 1 })
    await db.collection("products").createIndex({ name: "text", description: "text" })
    await db.collection("categories").createIndex({ slug: 1 }, { unique: true })
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
    await db.collection("orders").createIndex({ userId: 1 })
    await db.collection("orders").createIndex({ orderStatus: 1 })
    await db.collection("orders").createIndex({ createdAt: -1 })
    await db.collection("reviews").createIndex({ productId: 1 })
    await db.collection("reviews").createIndex({ userId: 1 })
    await db.collection("coupons").createIndex({ code: 1 }, { unique: true })
    await db.collection("addresses").createIndex({ userId: 1 })
    await db.collection("loginActivity").createIndex({ userId: 1 })
    await db.collection("loginActivity").createIndex({ fingerprint: 1 })
    await db.collection("blockedEmails").createIndex({ email: 1 }, { unique: true })
    await db.collection("banners").createIndex({ order: 1 })
    console.log("   ✅ Indexes created")

    // ========== PRINT SUMMARY ==========
    console.log("\n═══════════════════════════════════════════════════════════")
    console.log("🎉 DATABASE SEEDING COMPLETED!")
    console.log("═══════════════════════════════════════════════════════════\n")

    console.log("📊 Summary:")
    console.log(`   • Categories:        ${categories.length}`)
    console.log(`   • Products:          ${products.length}`)
    console.log(`   • Users:             ${users.length}`)
    console.log(`   • Banners:           ${banners.length}`)
    console.log(`   • Coupons:           ${coupons.length}`)
    console.log(`   • Addresses:         ${addresses.length}`)
    console.log(`   • Orders:            ${orders.length}`)
    console.log(`   • Reviews:           ${reviews.length}`)
    console.log(`   • Login Activities:  ${loginActivities.length}`)
    console.log(`   • Blocked Emails:    ${blockedEmails.length}`)
    console.log(`   • Contact Messages:  ${contactMessages.length}`)

    console.log("\n👥 User States Covered:")
    console.log("   • Active & Verified (can login with password/OTP)")
    console.log("   • Unverified (can login with password only)")
    console.log("   • Suspended (cannot login)")
    console.log("   • Blocked (cannot login)")
    console.log("   • Deleted - Self (soft deleted, email blocked)")
    console.log("   • Deleted - Admin (soft deleted, email blocked)")

    console.log("\n📦 Order Statuses Covered:")
    console.log("   • Placed (pending)")
    console.log("   • Processing")
    console.log("   • Shipped")
    console.log("   • Delivered")
    console.log("   • Cancelled")

    console.log("\n🔐 Test Accounts:")
    console.log("   ┌─────────────────────────────────────────────────────────┐")
    console.log("   │ Role     │ Email                    │ Password          │")
    console.log("   ├─────────────────────────────────────────────────────────┤")
    console.log("   │ Admin    │ admin@shopease.com       │ Admin@123         │")
    console.log("   │ User     │ test@example.com         │ Test@123          │")
    console.log("   │ User     │ john@example.com         │ John@123 (2FA)    │")
    console.log("   │ User     │ priya@example.com        │ Priya@123         │")
    console.log("   │ User     │ rahul@example.com        │ Rahul@123 (2FA)   │")
    console.log("   │ Unverif. │ newuser@example.com      │ NewUser@123       │")
    console.log("   │ Suspend. │ suspended@example.com    │ (cannot login)    │")
    console.log("   │ Blocked  │ blocked@example.com      │ (cannot login)    │")
    console.log("   └─────────────────────────────────────────────────────────┘")

    console.log("\n🎟️  Active Coupons:")
    console.log("   • WELCOME10 - 10% off (min ₹500)")
    console.log("   • FLAT200   - ₹200 off (min ₹1500)")
    console.log("   • SUMMER25  - 25% off (min ₹2000)")
    console.log("   • FREESHIP  - Free shipping (min ₹999)")
    console.log("   • VIP50     - 50% off (min ₹5000, limited)")
    console.log("   • NEWYEAR30 - 30% off (min ₹3000)")
    console.log("   • FLASH500  - ₹500 off (min ₹4000, expires soon)")

    console.log("\n⚠️  Low Stock Products:")
    console.log("   • Wireless Earbuds Pro (3 left)")
    console.log("   • Formal Blazer (2 left)")
    console.log("   • Fitness Tracker Watch (4 left)")
    console.log("   • Scented Candle Set (OUT OF STOCK)")
    console.log("")

  } catch (error) {
    console.error("❌ Error seeding database:", error)
  } finally {
    await client.close()
    console.log("🔌 Database connection closed")
  }
}

seedDatabase()





