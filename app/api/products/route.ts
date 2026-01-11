import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get("category")
    const featured = searchParams.get("featured")
    const isNew = searchParams.get("new")
    const search = searchParams.get("search")
    const sort = searchParams.get("sort") || "newest"
    
    // Validate pagination parameters
    const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "20") || 20))
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1") || 1)

    const db = await getDatabase()

    const query: Record<string, unknown> = {}

    if (category) query.category = String(category).trim()
    if (featured === "true") query.featured = true
    if (isNew === "true") query.isNew = true
    if (search) {
      // Escape special regex characters to prevent injection
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      query.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } }
      ]
    }

    let sortOption: Record<string, 1 | -1> = { createdAt: -1 }
    if (sort === "price-asc") sortOption = { price: 1 }
    if (sort === "price-desc") sortOption = { price: -1 }
    if (sort === "popular") sortOption = { sales: -1 }

    const skip = (page - 1) * limit

    const [products, total] = await Promise.all([
      db.collection("products").find(query).sort(sortOption).skip(skip).limit(limit).toArray(),
      db.collection("products").countDocuments(query),
    ])

    return NextResponse.json({
      products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Products fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
