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
    const showDeleted = searchParams.get("showDeleted") === "true"
    const onlyDeleted = searchParams.get("onlyDeleted") === "true"

    const db = await getDatabase()

    const query: Record<string, unknown> = {}
    
    // Filter by deleted status
    if (onlyDeleted) {
      query.isDeleted = true
    } else if (!showDeleted) {
      query.$or = [{ isDeleted: { $exists: false } }, { isDeleted: false }]
    }
    
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      const searchQuery = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } }
      ]
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchQuery }]
        delete query.$or
      } else {
        query.$or = searchQuery
      }
    }

    const skip = (page - 1) * limit

    const [users, total, totalUsers, verifiedUsers, adminUsers, deletedUsers] = await Promise.all([
      db
        .collection("users")
        .find(query, { projection: { password: 0 } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection("users").countDocuments(query),
      db.collection("users").countDocuments({ $or: [{ isDeleted: { $exists: false } }, { isDeleted: false }] }),
      db.collection("users").countDocuments({ emailVerified: true, $or: [{ isDeleted: { $exists: false } }, { isDeleted: false }] }),
      db.collection("users").countDocuments({ role: "admin" }),
      db.collection("users").countDocuments({ isDeleted: true }),
    ])

    return NextResponse.json({
      users,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
      stats: { total: totalUsers, verified: verifiedUsers, admins: adminUsers, deleted: deletedUsers }
    })
  } catch (error) {
    console.error("Admin users error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
