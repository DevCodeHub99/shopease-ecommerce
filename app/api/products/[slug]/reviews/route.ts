import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

// GET reviews for a product
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 50)
    const sort = searchParams.get("sort") || "newest" // newest, helpful, highest, lowest

    const db = await getDatabase()
    
    // Get product
    const product = await db.collection("products").findOne({ slug })
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // Build sort query
    let sortQuery: Record<string, 1 | -1> = { createdAt: -1 }
    if (sort === "helpful") sortQuery = { helpful: -1, createdAt: -1 }
    if (sort === "highest") sortQuery = { rating: -1, createdAt: -1 }
    if (sort === "lowest") sortQuery = { rating: 1, createdAt: -1 }

    const skip = (page - 1) * limit

    const [reviews, total, stats] = await Promise.all([
      db.collection("reviews")
        .find({ productId: product._id.toString() })
        .sort(sortQuery)
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection("reviews").countDocuments({ productId: product._id.toString() }),
      db.collection("reviews").aggregate([
        { $match: { productId: product._id.toString() } },
        {
          $group: {
            _id: null,
            avgRating: { $avg: "$rating" },
            total: { $sum: 1 },
            star5: { $sum: { $cond: [{ $eq: ["$rating", 5] }, 1, 0] } },
            star4: { $sum: { $cond: [{ $eq: ["$rating", 4] }, 1, 0] } },
            star3: { $sum: { $cond: [{ $eq: ["$rating", 3] }, 1, 0] } },
            star2: { $sum: { $cond: [{ $eq: ["$rating", 2] }, 1, 0] } },
            star1: { $sum: { $cond: [{ $eq: ["$rating", 1] }, 1, 0] } },
          }
        }
      ]).toArray()
    ])

    const ratingStats = stats[0] || { avgRating: 0, total: 0, star5: 0, star4: 0, star3: 0, star2: 0, star1: 0 }

    return NextResponse.json({
      reviews,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      stats: {
        average: Math.round((ratingStats.avgRating || 0) * 10) / 10,
        total: ratingStats.total,
        distribution: {
          5: ratingStats.star5,
          4: ratingStats.star4,
          3: ratingStats.star3,
          2: ratingStats.star2,
          1: ratingStats.star1,
        }
      }
    })
  } catch (error) {
    console.error("Get reviews error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}


// POST - Add a review
export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: "Please login to write a review" }, { status: auth.status })
    }

    const { slug } = await params
    const body = await request.json()
    const { rating, title, comment, images } = body

    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }
    if (!comment || comment.trim().length < 10) {
      return NextResponse.json({ error: "Review must be at least 10 characters" }, { status: 400 })
    }

    const db = await getDatabase()
    
    // Get product
    const product = await db.collection("products").findOne({ slug })
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // Check if user already reviewed this product
    const existingReview = await db.collection("reviews").findOne({
      productId: product._id.toString(),
      userId: auth.userId
    })
    if (existingReview) {
      return NextResponse.json({ error: "You have already reviewed this product" }, { status: 400 })
    }

    // Get user details
    const dbUser = await db.collection("users").findOne({ _id: new ObjectId(auth.userId) })

    // Check if verified purchase
    const hasOrdered = await db.collection("orders").findOne({
      userId: auth.userId,
      "items.productId": product._id.toString(),
      orderStatus: "delivered"
    })

    const review = {
      productId: product._id.toString(),
      userId: auth.userId,
      userName: dbUser?.name || "Anonymous",
      rating: Math.round(rating),
      title: title?.trim() || "",
      comment: comment.trim(),
      images: (images || []).slice(0, 5), // Max 5 images
      isVerifiedPurchase: !!hasOrdered,
      helpful: 0,
      helpfulVotes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.collection("reviews").insertOne(review)

    // Update product average rating
    const avgResult = await db.collection("reviews").aggregate([
      { $match: { productId: product._id.toString() } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } }
    ]).toArray()

    if (avgResult[0]) {
      await db.collection("products").updateOne(
        { _id: product._id },
        { 
          $set: { 
            avgRating: Math.round(avgResult[0].avg * 10) / 10,
            reviewCount: avgResult[0].count
          } 
        }
      )
    }

    return NextResponse.json({ success: true, review })
  } catch (error) {
    console.error("Create review error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
