import { NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"

export async function GET() {
  try {
    const db = await getDatabase()
    
    // Get only active banners, sorted by order
    const banners = await db.collection("banners")
      .find({ isActive: true })
      .sort({ order: 1 })
      .toArray()

    return NextResponse.json({ banners })
  } catch (error) {
    console.error("Get banners error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
