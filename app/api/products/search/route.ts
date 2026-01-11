import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")?.trim()

    if (!query || query.length < 2) {
      return NextResponse.json({ products: [] })
    }

    const db = await getDatabase()
    
    // Search products by name (case-insensitive)
    const products = await db.collection("products")
      .find({
        name: { $regex: query, $options: "i" }
      })
      .project({
        _id: 1,
        name: 1,
        slug: 1,
        price: 1,
        discountPrice: 1,
        images: { $slice: 1 },
        category: 1
      })
      .limit(6)
      .toArray()

    return NextResponse.json({ products })
  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
