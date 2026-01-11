import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const db = await getDatabase()
    const activities = await db.collection("loginActivity")
      .find({ userId: auth.userId })
      .sort({ lastLoginAt: -1 })
      .limit(10)
      .toArray()

    // Mark current session
    const currentToken = request.cookies.get("auth-token")?.value
    const activitiesWithCurrent = activities.map(a => ({
      ...a,
      timestamp: a.lastLoginAt, // For frontend compatibility
      isCurrent: a.sessionToken === currentToken?.slice(-10)
    }))

    return NextResponse.json({ activities: activitiesWithCurrent })
  } catch (error) {
    console.error("Get login activity error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Get location from IP address using free API
async function getLocationFromIP(ip: string): Promise<string> {
  try {
    // Handle localhost/private IPs
    if (!ip || ip === "Unknown" || ip === "::1" || ip === "127.0.0.1" || ip.startsWith("192.168.") || ip.startsWith("10.") || ip.startsWith("172.")) {
      return "Local Device"
    }

    const res = await fetch(`http://ip-api.com/json/${ip}?fields=status,city,regionName,country`, {
      signal: AbortSignal.timeout(5000)
    })
    
    if (res.ok) {
      const data = await res.json()
      if (data.status === "success" && data.city) {
        return `${data.city}, ${data.regionName || data.country}`
      }
    }
    return "Unknown Location"
  } catch (error) {
    console.error("Geolocation error:", error)
    return "Unknown Location"
  }
}

// Helper function to log login activity (call this from login API)
export async function logLoginActivity(
  userId: string,
  request: NextRequest,
  sessionToken?: string
) {
  try {
    const db = await getDatabase()
    const userAgent = request.headers.get("user-agent") || ""
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
               request.headers.get("x-real-ip") || 
               "Unknown"

    // Parse user agent
    const browser = getBrowser(userAgent)
    const os = getOS(userAgent)
    const device = getDevice(userAgent)

    // Create a fingerprint for this device/browser combo
    const fingerprint = `${userId}-${device}-${browser}-${os}-${ip}`

    // Check if this device already exists
    const existingActivity = await db.collection("loginActivity").findOne({
      fingerprint
    })

    const now = new Date()

    if (existingActivity) {
      // Update existing entry with new timestamp and session token
      await db.collection("loginActivity").updateOne(
        { fingerprint },
        {
          $set: {
            sessionToken: sessionToken?.slice(-10),
            lastLoginAt: now,
          },
          $inc: { loginCount: 1 }
        }
      )
    } else {
      // Get location for new device
      const location = await getLocationFromIP(ip)

      // Create new entry
      await db.collection("loginActivity").insertOne({
        userId,
        fingerprint,
        device,
        browser,
        os,
        ip,
        location,
        sessionToken: sessionToken?.slice(-10),
        loginCount: 1,
        firstLoginAt: now,
        lastLoginAt: now,
      })

      // Cleanup: Keep only last 10 unique devices per user
      const allActivities = await db.collection("loginActivity")
        .find({ userId })
        .sort({ lastLoginAt: -1 })
        .toArray()

      if (allActivities.length > 10) {
        const toDelete = allActivities.slice(10).map(a => a._id)
        await db.collection("loginActivity").deleteMany({
          _id: { $in: toDelete }
        })
      }
    }
  } catch (error) {
    console.error("Failed to log login activity:", error)
  }
}

function getBrowser(ua: string): string {
  if (ua.includes("Firefox")) return "Firefox"
  if (ua.includes("Edg")) return "Edge"
  if (ua.includes("Chrome")) return "Chrome"
  if (ua.includes("Safari")) return "Safari"
  if (ua.includes("Opera")) return "Opera"
  return "Unknown Browser"
}

function getOS(ua: string): string {
  if (ua.includes("Windows")) return "Windows"
  if (ua.includes("Mac OS")) return "macOS"
  if (ua.includes("Linux")) return "Linux"
  if (ua.includes("Android")) return "Android"
  if (ua.includes("iPhone") || ua.includes("iPad")) return "iOS"
  return "Unknown OS"
}

function getDevice(ua: string): string {
  if (ua.includes("Mobile") || ua.includes("Android") || ua.includes("iPhone")) return "Mobile"
  if (ua.includes("Tablet") || ua.includes("iPad")) return "Tablet"
  return "Desktop"
}
