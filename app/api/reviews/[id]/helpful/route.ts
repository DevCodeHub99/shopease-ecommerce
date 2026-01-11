import { NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { verifyAuth, isAuthError } from "@/lib/auth"
import { ObjectId } from "mongodb"

// POST - Vote review as helpful
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAuth()
    if (isAuthError(auth)) {
      return NextResponse.json({ error: "Please login to vote" }, { status: auth.status })
    }

    const { id } = await params
    const db = await getDatabase()

    const review = await db.collection("reviews").findOne({ _id: new ObjectId(id) })
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 })
    }

    // Check if already voted
    const hasVoted = (review.helpfulVotes || []).includes(auth.userId)

    if (hasVoted) {
      // Remove vote
      await db.collection("reviews").updateOne(
        { _id: new ObjectId(id) },
        { 
          $pull: { helpfulVotes: auth.userId },
          $inc: { helpful: -1 }
        }
      )
      return NextResponse.json({ success: true, action: "removed" })
    } else {
      // Add vote
      await db.collection("reviews").updateOne(
        { _id: new ObjectId(id) },
        { 
          $addToSet: { helpfulVotes: auth.userId },
          $inc: { helpful: 1 }
        }
      )
      return NextResponse.json({ success: true, action: "added" })
    }
  } catch (error) {
    console.error("Helpful vote error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
