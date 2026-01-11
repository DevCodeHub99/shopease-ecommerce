import { NextRequest, NextResponse } from "next/server"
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
    const addresses = await db.collection("addresses")
      .find({ userId: auth.userId })
      .sort({ isDefault: -1, createdAt: -1 })
      .toArray()

    return NextResponse.json({ addresses })
  } catch (error) {
    console.error("Get addresses error:", error)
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
    const { label, fullName, phone, address, city, state, pincode } = body

    if (!fullName || !phone || !address || !city || !state || !pincode) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    const db = await getDatabase()
    
    // Check if this is the first address (make it default)
    const existingCount = await db.collection("addresses").countDocuments({ userId: auth.userId })
    const isDefault = existingCount === 0

    const result = await db.collection("addresses").insertOne({
      userId: auth.userId,
      label: label || "home",
      fullName,
      phone,
      address,
      city,
      state,
      pincode,
      isDefault,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({ success: true, addressId: result.insertedId })
  } catch (error) {
    console.error("Create address error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
