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
    const status = searchParams.get("status")

    const db = await getDatabase()

    const query: Record<string, unknown> = {}
    if (status && status !== "all") {
      // Validate status
      const validStatuses = ["placed", "processing", "shipped", "delivered", "cancelled"]
      if (validStatuses.includes(status)) {
        query.orderStatus = status
      }
    }

    const skip = (page - 1) * limit

    const [orders, total] = await Promise.all([
      db.collection("orders").find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      db.collection("orders").countDocuments(query),
    ])

    return NextResponse.json({
      orders,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error("Admin orders error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
