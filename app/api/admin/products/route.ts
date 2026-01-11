import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAdmin, isAuthError } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const searchParams = request.nextUrl.searchParams
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1") || 1)
    const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "10") || 10))
    const search = searchParams.get("search") || ""

    const db = await getDatabase()

    const query: Record<string, unknown> = {}
    if (search) {
      // Escape special regex characters to prevent injection
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      query.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { slug: { $regex: escapedSearch, $options: "i" } }
      ]
    }

    const skip = (page - 1) * limit

    const [products, total] = await Promise.all([
      db.collection("products").find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      db.collection("products").countDocuments(query),
    ])

    return NextResponse.json({
      products,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error("Admin products error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const body = await request.json()
    const { name, description, shortDescription, price, discountPrice, images, category, stock, featured, isNew } = body

    // Input validation
    if (!name || price === undefined || !category) {
      return NextResponse.json({ error: "Name, price, and category are required" }, { status: 400 })
    }

    // Sanitize and validate name
    const sanitizedName = String(name).trim().slice(0, 200)
    if (sanitizedName.length < 2) {
      return NextResponse.json({ error: "Product name must be at least 2 characters" }, { status: 400 })
    }

    // Validate price
    const numPrice = Number(price)
    if (isNaN(numPrice) || numPrice < 0 || numPrice > 10000000) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 })
    }

    // Validate discount price if provided
    let numDiscountPrice: number | undefined
    if (discountPrice !== undefined && discountPrice !== null && discountPrice !== "") {
      numDiscountPrice = Number(discountPrice)
      if (isNaN(numDiscountPrice) || numDiscountPrice < 0 || numDiscountPrice >= numPrice) {
        return NextResponse.json({ error: "Discount price must be less than regular price" }, { status: 400 })
      }
    }

    // Validate stock
    const numStock = Number(stock) || 0
    if (numStock < 0 || numStock > 1000000) {
      return NextResponse.json({ error: "Invalid stock quantity" }, { status: 400 })
    }

    // Validate images array
    const validImages = Array.isArray(images) 
      ? images.filter(img => typeof img === "string" && img.trim().length > 0).slice(0, 10)
      : []

    // Sanitize category
    const sanitizedCategory = String(category).trim().slice(0, 100)

    const slug = sanitizedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")

    const db = await getDatabase()

    const existingProduct = await db.collection("products").findOne({ slug })
    if (existingProduct) {
      return NextResponse.json({ error: "Product with this name already exists" }, { status: 400 })
    }

    const product = {
      name: sanitizedName,
      slug,
      description: String(description || "").trim().slice(0, 5000),
      shortDescription: String(shortDescription || "").trim().slice(0, 500),
      price: numPrice,
      discountPrice: numDiscountPrice,
      images: validImages,
      category: sanitizedCategory,
      stock: numStock,
      featured: Boolean(featured),
      isNew: Boolean(isNew),
      sales: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("products").insertOne(product)

    return NextResponse.json({ success: true, product: { ...product, _id: result.insertedId } })
  } catch (error) {
    console.error("Create product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
