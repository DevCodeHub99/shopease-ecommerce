import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

// Phone validation
const PHONE_REGEX = /^[0-9]{10,15}$/

export async function GET() {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(auth.userId) },
      { projection: { password: 0 } }
    )

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error("Get profile error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const body = await request.json()
    const { name, phone } = body

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    }

    // Validate and sanitize name
    if (name !== undefined) {
      if (typeof name !== "string") {
        return NextResponse.json({ error: "Invalid name" }, { status: 400 })
      }
      const sanitizedName = name.trim()
      if (sanitizedName.length < 2) {
        return NextResponse.json({ error: "Name must be at least 2 characters" }, { status: 400 })
      }
      if (sanitizedName.length > 100) {
        return NextResponse.json({ error: "Name is too long" }, { status: 400 })
      }
      updateData.name = sanitizedName
    }

    // Validate and sanitize phone
    if (phone !== undefined) {
      if (phone === "" || phone === null) {
        updateData.phone = null
      } else {
        if (typeof phone !== "string") {
          return NextResponse.json({ error: "Invalid phone number" }, { status: 400 })
        }
        const sanitizedPhone = phone.trim().replace(/\s/g, "")
        if (sanitizedPhone && !PHONE_REGEX.test(sanitizedPhone)) {
          return NextResponse.json({ error: "Invalid phone number format" }, { status: 400 })
        }
        updateData.phone = sanitizedPhone || null
      }
    }

    const db = await getDatabase()
    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get updated user
    const updatedUser = await db.collection("users").findOne(
      { _id: new ObjectId(auth.userId) },
      { projection: { password: 0 } }
    )

    return NextResponse.json({ success: true, user: updatedUser })
  } catch (error) {
    console.error("Update profile error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
