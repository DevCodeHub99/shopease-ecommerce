import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAdmin, isAuthError } from "@/lib/auth"

export async function GET() {
  try {
    const auth = await verifyAdmin()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const categories = await db.collection("categories").find({}).toArray()

    return NextResponse.json({ categories })
  } catch (error) {
    console.error("Admin categories error:", error)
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
    const { name, description, image } = body

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    // Sanitize inputs
    const sanitizedName = String(name).trim().slice(0, 100)
    if (sanitizedName.length < 2) {
      return NextResponse.json({ error: "Category name must be at least 2 characters" }, { status: 400 })
    }

    const slug = sanitizedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")

    const db = await getDatabase()

    const existingCategory = await db.collection("categories").findOne({ slug })
    if (existingCategory) {
      return NextResponse.json({ error: "Category already exists" }, { status: 400 })
    }

    const category = {
      name: sanitizedName,
      slug,
      description: String(description || "").trim().slice(0, 500),
      image: String(image || "").trim().slice(0, 500),
      createdAt: new Date(),
    }

    const result = await db.collection("categories").insertOne(category)

    return NextResponse.json({ success: true, category: { ...category, _id: result.insertedId } })
  } catch (error) {
    console.error("Create category error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
