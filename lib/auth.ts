import { jwtVerify } from "jose"
import { cookies } from "next/headers"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key")

export interface AuthResult {
  userId: string
  role: string
}

export interface AuthError {
  error: string
  status: number
}

/**
 * Verify user authentication from JWT token in cookies
 * Returns user info if authenticated, error object if not
 */
export async function verifyAuth(): Promise<AuthResult | AuthError> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return { error: "Not authenticated", status: 401 }
    }

    const { payload } = await jwtVerify(token, JWT_SECRET)
    
    return {
      userId: payload.userId as string,
      role: payload.role as string,
    }
  } catch {
    return { error: "Invalid or expired session", status: 401 }
  }
}

/**
 * Verify admin authentication using admin-specific token
 * Returns user info if admin, error object if not
 */
export async function verifyAdmin(): Promise<AuthResult | AuthError> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("admin-token")?.value

    if (!token) {
      return { error: "Admin authentication required", status: 401 }
    }

    const { payload } = await jwtVerify(token, JWT_SECRET)
    
    // Verify it's an admin token
    if (!payload.isAdmin || payload.role !== "admin") {
      return { error: "Admin access required", status: 403 }
    }

    return {
      userId: payload.userId as string,
      role: payload.role as string,
    }
  } catch {
    return { error: "Invalid or expired admin session", status: 401 }
  }
}

/**
 * Type guard to check if auth result is an error
 */
export function isAuthError(result: AuthResult | AuthError): result is AuthError {
  return "error" in result
}
