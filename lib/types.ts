import type { ObjectId } from "mongodb"

export interface Product {
  _id?: ObjectId
  name: string
  slug: string
  description: string
  shortDescription: string
  price: number
  discountPrice?: number
  images: string[]
  category: string
  stock: number
  featured: boolean
  isNew: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Category {
  _id?: ObjectId
  name: string
  slug: string
  description: string
  image: string
}

export interface User {
  _id?: ObjectId
  name: string
  email: string
  password: string
  role: "user" | "admin"
  phone?: string
  profilePicture?: string
  profilePicturePublicId?: string
  addresses: Address[]
  wishlist: string[]
  isVerified?: boolean
  emailVerified?: boolean
  twoFactorEnabled?: boolean
  twoFactorMethod?: "email" | "none"
  createdAt: Date
  updatedAt?: Date
}

export interface Address {
  _id?: ObjectId
  name: string
  phone: string
  street: string
  city: string
  state: string
  pincode: string
  isDefault: boolean
}

export interface CartItem {
  productId: string
  name: string
  price: number
  image: string
  quantity: number
}

export interface Order {
  _id?: ObjectId
  userId?: string
  items: CartItem[]
  shippingAddress: Address
  paymentMethod: "cod" | "upi" | "card"
  paymentStatus: "pending" | "paid" | "failed"
  orderStatus: "placed" | "processing" | "shipped" | "delivered" | "cancelled"
  subtotal: number
  deliveryFee: number
  tax: number
  discount: number
  couponCode?: string
  total: number
  trackingNumber?: string
  trackingHistory: TrackingEvent[]
  expectedDelivery?: Date
  createdAt: Date
  updatedAt: Date
}

export interface TrackingEvent {
  status: string
  description: string
  location?: string
  timestamp: Date
}

export interface Coupon {
  _id?: ObjectId
  code: string
  discountType: "percentage" | "fixed"
  discountValue: number
  minOrderAmount: number
  maxUses: number
  usedCount: number
  expiresAt: Date
  isActive: boolean
}

export interface Review {
  _id?: ObjectId
  productId: string
  userId: string
  userName: string
  rating: number
  title: string
  comment: string
  isVerifiedPurchase: boolean
  helpful: number
  createdAt: Date
  updatedAt: Date
}

export interface WishlistItem {
  productId: string
  name: string
  price: number
  discountPrice?: number
  image: string
  addedAt: Date
}
