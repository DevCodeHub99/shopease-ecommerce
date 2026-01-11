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
    const banners = await db.collection("banners").find({}).sort({ order: 1 }).toArray()

    return NextResponse.json({ banners })
  } catch (error) {
    console.error("Get banners error:", error)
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
    const { title, subtitle, description, cta, link, image } = body

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 })
    }

    const db = await getDatabase()
    
    // Get max order
    const lastBanner = await db.collection("banners").findOne({}, { sort: { order: -1 } })
    const order = (lastBanner?.order || 0) + 1

    const banner = {
      title,
      subtitle: subtitle || "",
      description: description || "",
      cta: cta || "Shop Now",
      link: link || "/products",
      linkType: body.linkType || "all-products",
      image: image || "",
      isActive: true,
      order,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("banners").insertOne(banner)

    return NextResponse.json({ 
      success: true, 
      banner: { ...banner, _id: result.insertedId } 
    })
  } catch (error) {
    console.error("Create banner error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
