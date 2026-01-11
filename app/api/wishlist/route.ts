import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function GET() {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne({ _id: new ObjectId(auth.userId) })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const wishlistIds = user.wishlist || []
    
    if (wishlistIds.length === 0) {
      return NextResponse.json({ products: [] })
    }

    // Filter valid ObjectIds only
    const validIds = wishlistIds.filter((id: string) => ObjectId.isValid(id))

    const products = await db.collection("products").find({
      _id: { $in: validIds.map((id: string) => new ObjectId(id)) }
    }).toArray()

    return NextResponse.json({ products })
  } catch (error) {
    console.error("Get wishlist error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const body = await request.json()
    const { productId } = body

    if (!productId || typeof productId !== "string") {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 })
    }

    // Validate productId format
    if (!ObjectId.isValid(productId)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
    }

    const db = await getDatabase()

    // Verify product exists
    const product = await db.collection("products").findOne({ _id: new ObjectId(productId) })
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }
    
    await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      { $addToSet: { wishlist: productId } }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Add to wishlist error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 })
    }

    // Validate productId format
    if (!ObjectId.isValid(productId)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
    }

    const db = await getDatabase()
    
    await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      { $pull: { wishlist: productId } }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Remove from wishlist error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
