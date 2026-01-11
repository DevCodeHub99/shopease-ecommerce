import { NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { jwtVerify } from "jose"
import { cookies } from "next/headers"
import { ObjectId } from "mongodb"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key")

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("admin-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const { payload } = await jwtVerify(token, JWT_SECRET)

    // Verify it's an admin token
    if (!payload.isAdmin || payload.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne({ 
      _id: new ObjectId(payload.userId as string) 
    })

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 })
    }

    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({ user: userWithoutPassword })
  } catch {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 })
  }
}
