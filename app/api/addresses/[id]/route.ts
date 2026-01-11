import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

// Phone validation - basic format check
const PHONE_REGEX = /^[0-9]{10,15}$/
// Pincode validation
const PINCODE_REGEX = /^[0-9]{4,10}$/

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params

    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid address ID" }, { status: 400 })
    }

    const body = await request.json()
    const { name, phone, street, city, state, pincode, isDefault } = body

    // Input validation
    if (!name || !phone || !street || !city || !state || !pincode) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    // Sanitize and validate inputs
    const sanitizedName = String(name).trim().slice(0, 100)
    const sanitizedPhone = String(phone).trim().replace(/\s/g, "")
    const sanitizedStreet = String(street).trim().slice(0, 500)
    const sanitizedCity = String(city).trim().slice(0, 100)
    const sanitizedState = String(state).trim().slice(0, 100)
    const sanitizedPincode = String(pincode).trim()

    if (sanitizedName.length < 2) {
      return NextResponse.json({ error: "Name must be at least 2 characters" }, { status: 400 })
    }

    if (!PHONE_REGEX.test(sanitizedPhone)) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 })
    }

    if (sanitizedStreet.length < 5) {
      return NextResponse.json({ error: "Street address too short" }, { status: 400 })
    }

    if (!PINCODE_REGEX.test(sanitizedPincode)) {
      return NextResponse.json({ error: "Invalid PIN code" }, { status: 400 })
    }

    const db = await getDatabase()

    // If setting as default, unset other defaults first
    if (isDefault) {
      await db.collection("users").updateOne(
        { _id: new ObjectId(auth.userId) },
        { $set: { "addresses.$[].isDefault": false } }
      )
    }

    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId), "addresses._id": new ObjectId(id) },
      {
        $set: {
          "addresses.$.name": sanitizedName,
          "addresses.$.phone": sanitizedPhone,
          "addresses.$.street": sanitizedStreet,
          "addresses.$.city": sanitizedCity,
          "addresses.$.state": sanitizedState,
          "addresses.$.pincode": sanitizedPincode,
          "addresses.$.isDefault": Boolean(isDefault),
        },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update address error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { id } = await params

    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid address ID" }, { status: 400 })
    }

    const db = await getDatabase()

    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      { $pull: { addresses: { _id: new ObjectId(id) } } as any }
    )

    if (result.modifiedCount === 0) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete address error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
