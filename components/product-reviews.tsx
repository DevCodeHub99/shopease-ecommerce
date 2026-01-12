"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useAuth } from "@/lib/auth-context"
import { Star, ThumbsUp, CheckCircle, ImagePlus, X, Loader2 } from "lucide-react"

interface Review {
  _id: string
  userName: string
  rating: number
  title: string
  comment: string
  images: string[]
  isVerifiedPurchase: boolean
  helpful: number
  helpfulVotes: string[]
  createdAt: string
}

interface ReviewStats {
  average: number
  total: number
  distribution: { [key: number]: number }
}

interface ProductReviewsProps {
  productSlug: string
}

export function ProductReviews({ productSlug }: ProductReviewsProps) {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState<ReviewStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState("newest")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  
  // Form state
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [title, setTitle] = useState("")
  const [comment, setComment] = useState("")
  const [images, setImages] = useState<string[]>([])

  useEffect(() => {
    fetchReviews()
  }, [productSlug, sort])

  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/products/${productSlug}/reviews?sort=${sort}`)
      if (res.ok) {
        const data = await res.json()
        setReviews(data.reviews || [])
        setStats(data.stats || null)
      }
    } catch (error) {
      console.error("Failed to fetch reviews:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    setError("")
    if (comment.length < 10) {
      setError("Review must be at least 10 characters")
      return
    }
    
    setSubmitting(true)
    try {
      const res = await fetch(`/api/products/${productSlug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, title, comment, images }),
      })
      const data = await res.json()
      
      if (res.ok) {
        setDialogOpen(false)
        setRating(5)
        setTitle("")
        setComment("")
        setImages([])
        fetchReviews()
      } else {
        setError(data.error || "Failed to submit review")
      }
    } catch {
      setError("Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  const handleHelpful = async (reviewId: string) => {
    if (!user) return
    try {
      await fetch(`/api/reviews/${reviewId}/helpful`, { method: "POST" })
      fetchReviews()
    } catch (error) {
      console.error("Failed to vote:", error)
    }
  }

  const handleImageAdd = () => {
    const url = prompt("Enter image URL:")
    if (url && images.length < 5) {
      setImages([...images, url])
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    })
  }

  const StarRating = ({ value, interactive = false, size = "md" }: { value: number; interactive?: boolean; size?: "sm" | "md" | "lg" }) => {
    const sizeClass = size === "sm" ? "h-3 w-3" : size === "lg" ? "h-6 w-6" : "h-4 w-4"
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && setRating(star)}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            className={interactive ? "cursor-pointer" : "cursor-default"}
          >
            <Star
              className={`${sizeClass} ${
                star <= (interactive ? (hoverRating || rating) : value)
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Customer Reviews</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>{user ? "Write a Review" : "Login to Review"}</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Write a Review</DialogTitle>
            </DialogHeader>
            {!user ? (
              <p className="text-center py-4 text-muted-foreground">Please login to write a review</p>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Rating</Label>
                  <StarRating value={rating} interactive size="lg" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Title (optional)</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Summarize your review"
                    maxLength={100}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="comment">Your Review</Label>
                  <Textarea
                    id="comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What did you like or dislike about this product?"
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground">{comment.length}/500 characters</p>
                </div>
                <div className="space-y-2">
                  <Label>Photos (optional)</Label>
                  <div className="flex flex-wrap gap-2">
                    {images.map((img, i) => (
                      <div key={i} className="relative w-16 h-16 rounded border overflow-hidden">
                        <Image src={img} alt="" fill className="object-cover" />
                        <button
                          onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                          className="absolute top-0 right-0 bg-black/50 p-0.5 rounded-bl"
                        >
                          <X className="h-3 w-3 text-white" />
                        </button>
                      </div>
                    ))}
                    {images.length < 5 && (
                      <button
                        onClick={handleImageAdd}
                        className="w-16 h-16 rounded border-2 border-dashed flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                      >
                        <ImagePlus className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button onClick={handleSubmit} disabled={submitting} className="w-full">
                  {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting...</> : "Submit Review"}
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      {stats && stats.total > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] md:grid-cols-[200px_1fr] gap-4 sm:gap-6 p-4 bg-secondary/30 rounded-lg">
          <div className="text-center sm:text-left flex sm:flex-col items-center sm:items-center justify-center gap-3 sm:gap-1">
            <div className="text-3xl sm:text-4xl font-bold">{stats.average}</div>
            <div>
              <StarRating value={stats.average} />
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">{stats.total} reviews</p>
            </div>
          </div>
          <div className="space-y-1.5 sm:space-y-2">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="flex items-center gap-2">
                <span className="text-xs sm:text-sm w-6 sm:w-8">{star} ★</span>
                <Progress value={(stats.distribution[star] / stats.total) * 100} className="h-1.5 sm:h-2 flex-1" />
                <span className="text-xs sm:text-sm text-muted-foreground w-6 sm:w-8">{stats.distribution[star]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sort */}
      {reviews.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
          {["newest", "helpful", "highest", "lowest"].map((s) => (
            <Button
              key={s}
              variant={sort === s ? "default" : "outline"}
              size="sm"
              onClick={() => setSort(s)}
              className="capitalize shrink-0 text-xs sm:text-sm"
            >
              {s === "newest" ? "Recent" : s === "helpful" ? "Helpful" : s === "highest" ? "Highest" : "Lowest"}
            </Button>
          ))}
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="text-center py-8">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p>No reviews yet. Be the first to review this product!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review._id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <StarRating value={review.rating} size="sm" />
                    {review.title && <span className="font-medium">{review.title}</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <span>{review.userName}</span>
                    {review.isVerifiedPurchase && (
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="h-3 w-3" /> Verified Purchase
                      </span>
                    )}
                    <span>•</span>
                    <span>{formatDate(review.createdAt)}</span>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm">{review.comment}</p>
              {review.images && review.images.length > 0 && (
                <div className="flex gap-2 mt-3">
                  {review.images.map((img, i) => (
                    <div key={i} className="relative w-16 h-16 rounded overflow-hidden">
                      <Image src={img} alt="" fill className="object-cover" />
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-3 flex items-center gap-4">
                <button
                  onClick={() => handleHelpful(review._id)}
                  className={`flex items-center gap-1 text-sm ${
                    user && review.helpfulVotes?.includes(user._id || "") 
                      ? "text-primary" 
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  disabled={!user}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Helpful ({review.helpful})
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
