import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { uploadImage, deleteImage } from "@/lib/cloudinary"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "Invalid file type. Use JPG, PNG, WebP or GIF" }, { status: 400 })
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large. Max 2MB allowed" }, { status: 400 })
    }

    // Convert to base64 for Cloudinary upload
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = `data:${file.type};base64,${buffer.toString("base64")}`

    // Upload to Cloudinary
    const { url, publicId } = await uploadImage(base64, "profile-pictures")

    // Get current user to check for existing profile picture
    const db = await getDatabase()
    const user = await db.collection("users").findOne({ _id: new ObjectId(auth.userId) })
    
    // Delete old profile picture from Cloudinary if exists
    if (user?.profilePicturePublicId) {
      await deleteImage(user.profilePicturePublicId)
    }

    // Update user with new profile picture URL
    await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      { 
        $set: { 
          profilePicture: url, 
          profilePicturePublicId: publicId,
          updatedAt: new Date() 
        } 
      }
    )

    return NextResponse.json({ success: true, profilePicture: url })
  } catch (error) {
    console.error("Profile picture upload error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const user = await db.collection("users").findOne({ _id: new ObjectId(auth.userId) })

    // Delete from Cloudinary if exists
    if (user?.profilePicturePublicId) {
      await deleteImage(user.profilePicturePublicId)
    }

    // Remove from database
    await db.collection("users").updateOne(
      { _id: new ObjectId(auth.userId) },
      { 
        $unset: { profilePicture: "", profilePicturePublicId: "" }, 
        $set: { updatedAt: new Date() } 
      }
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Profile picture delete error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
