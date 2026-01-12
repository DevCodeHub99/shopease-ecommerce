import { v2 as cloudinary } from 'cloudinary'

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export { cloudinary }

// Upload image to Cloudinary
export async function uploadImage(
  file: string, // base64 string or URL
  folder: string = 'products'
): Promise<{ url: string; publicId: string }> {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder: `shopease/${folder}`,
      transformation: [
        { width: 1000, height: 1000, crop: 'limit' }, // Max dimensions
        { quality: 'auto:good' }, // Auto quality
        { fetch_format: 'auto' }, // Auto format (WebP/AVIF)
      ],
    })

    return {
      url: result.secure_url,
      publicId: result.public_id,
    }
  } catch (error) {
    console.error('Cloudinary upload error:', error)
    throw new Error('Failed to upload image')
  }
}

// Upload multiple images
export async function uploadImages(
  files: string[],
  folder: string = 'products'
): Promise<{ url: string; publicId: string }[]> {
  const uploads = files.map((file) => uploadImage(file, folder))
  return Promise.all(uploads)
}

// Delete image from Cloudinary
export async function deleteImage(publicId: string): Promise<boolean> {
  try {
    await cloudinary.uploader.destroy(publicId)
    return true
  } catch (error) {
    console.error('Cloudinary delete error:', error)
    return false
  }
}

// Generate optimized URL with transformations
export function getOptimizedUrl(
  publicId: string,
  options: {
    width?: number
    height?: number
    crop?: string
    quality?: string
  } = {}
): string {
  const { width = 500, height = 500, crop = 'fill', quality = 'auto:good' } = options

  return cloudinary.url(publicId, {
    transformation: [
      { width, height, crop },
      { quality },
      { fetch_format: 'auto' },
    ],
  })
}

// Generate thumbnail URL
export function getThumbnailUrl(publicId: string, size: number = 150): string {
  return cloudinary.url(publicId, {
    transformation: [
      { width: size, height: size, crop: 'fill' },
      { quality: 'auto:low' },
      { fetch_format: 'auto' },
    ],
  })
}
