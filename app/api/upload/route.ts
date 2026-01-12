import { type NextRequest, NextResponse } from "next/server"
import { uploadImage, uploadImages, deleteImage } from "@/lib/cloudinary"
import { cookies } from "next/headers"
import { jwtVerify } from "jose"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key")

// Verify admin authentication
async function verifyAdmin() {
  const cookieStore = await cookies()
  const token = cookieStore.get("admin-token")?.value

  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    if (payload.role !== "admin") return null
    return payload
  } catch {
    return null
  }
}

// POST - Upload image(s) to Cloudinary
export async function POST(request: NextRequest) {
  try {
    const admin = await verifyAdmin()
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { image, images, folder = "products" } = body

    // Single image upload
    if (image) {
      const result = await uploadImage(image, folder)
      return NextResponse.json({ 
        success: true, 
        url: result.url, 
        publicId: result.publicId 
      })
    }

    // Multiple images upload
    if (images && Array.isArray(images)) {
      const results = await uploadImages(images, folder)
      return NextResponse.json({ 
        success: true, 
        images: results 
      })
    }

    return NextResponse.json({ error: "No image provided" }, { status: 400 })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Failed to upload image" }, { status: 500 })
  }
}

// DELETE - Remove image from Cloudinary
export async function DELETE(request: NextRequest) {
  try {
    const admin = await verifyAdmin()
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const publicId = searchParams.get("publicId")

    if (!publicId) {
      return NextResponse.json({ error: "Public ID required" }, { status: 400 })
    }

    const success = await deleteImage(publicId)
    
    if (success) {
      return NextResponse.json({ success: true })
    } else {
      return NextResponse.json({ error: "Failed to delete image" }, { status: 500 })
    }
  } catch (error) {
    console.error("Delete error:", error)
    return NextResponse.json({ error: "Failed to delete image" }, { status: 500 })
  }
}
