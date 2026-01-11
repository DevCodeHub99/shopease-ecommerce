import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAdmin, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params
    
    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
    }

    const body = await request.json()
    const db = await getDatabase()

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    }

    // Validate and sanitize fields
    if (body.name !== undefined) {
      const name = String(body.name).trim().slice(0, 200)
      if (name.length < 2) {
        return NextResponse.json({ error: "Product name must be at least 2 characters" }, { status: 400 })
      }
      updateData.name = name
      updateData.slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
    }

    if (body.price !== undefined) {
      const price = Number(body.price)
      if (isNaN(price) || price < 0 || price > 10000000) {
        return NextResponse.json({ error: "Invalid price" }, { status: 400 })
      }
      updateData.price = price
    }

    if (body.discountPrice !== undefined) {
      if (body.discountPrice === null || body.discountPrice === "") {
        updateData.discountPrice = undefined
      } else {
        const discountPrice = Number(body.discountPrice)
        const currentPrice = updateData.price as number || (await db.collection("products").findOne({ _id: new ObjectId(id) }))?.price
        if (isNaN(discountPrice) || discountPrice < 0 || (currentPrice && discountPrice >= currentPrice)) {
          return NextResponse.json({ error: "Discount price must be less than regular price" }, { status: 400 })
        }
        updateData.discountPrice = discountPrice
      }
    }

    if (body.stock !== undefined) {
      const stock = Number(body.stock)
      if (isNaN(stock) || stock < 0 || stock > 1000000) {
        return NextResponse.json({ error: "Invalid stock quantity" }, { status: 400 })
      }
      updateData.stock = stock
    }

    if (body.description !== undefined) {
      updateData.description = String(body.description).trim().slice(0, 5000)
    }

    if (body.shortDescription !== undefined) {
      updateData.shortDescription = String(body.shortDescription).trim().slice(0, 500)
    }

    if (body.images !== undefined) {
      updateData.images = Array.isArray(body.images)
        ? body.images.filter((img: unknown) => typeof img === "string" && String(img).trim().length > 0).slice(0, 10)
        : []
    }

    if (body.category !== undefined) {
      updateData.category = String(body.category).trim().slice(0, 100)
    }

    if (body.featured !== undefined) {
      updateData.featured = Boolean(body.featured)
    }

    if (body.isNew !== undefined) {
      updateData.isNew = Boolean(body.isNew)
    }

    const result = await db.collection("products").updateOne({ _id: new ObjectId(id) }, { $set: updateData })

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params
    
    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
    }

    const db = await getDatabase()
    const result = await db.collection("products").deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
