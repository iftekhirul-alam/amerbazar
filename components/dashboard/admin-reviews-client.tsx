"use client"

import * as React from "react"
import { MessageSquare, Search, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { dashboardApi, type ReviewRecord } from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"

/**
 * Moderation UI wired to existing `GET /api/reviews/listing/:listingId`,
 * `GET /api/reviews/seller/:sellerId`, and `DELETE /api/reviews/:id`.
 *
 * Missing backend endpoint documented for separate task:
 * - `GET /api/reviews` (admin paginated list of all platform reviews).
 */
export function AdminReviewsClient() {
  const [scope, setScope] = React.useState<"listing" | "seller">("listing")
  const [targetId, setTargetId] = React.useState("")
  const [items, setItems] = React.useState<ReviewRecord[]>([])
  const [searched, setSearched] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleLookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const id = targetId.trim()
    if (!id) return
    setLoading(true)
    setError(null)
    setSearched(true)
    try {
      const list =
        scope === "listing"
          ? await dashboardApi.listReviewsByListing(id)
          : await dashboardApi.listReviewsBySeller(id)
      setItems(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load reviews.")
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(reviewId: string) {
    try {
      await dashboardApi.deleteReview(reviewId)
      setItems((prev) => prev.filter((r) => r.id !== reviewId))
      toast.success("Review deleted and ratings recalculated.")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.")
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-highlight/35 bg-accent/45 px-4 py-3 text-xs text-heading">
        <strong>Backend note:</strong> The current API exposes reviews by{" "}
        <code className="font-mono">listingId</code> or{" "}
        <code className="font-mono">sellerId</code> (no platform-wide{" "}
        <code className="font-mono">GET /api/reviews</code> endpoint yet).
        Enter a listing or seller ID below to moderate reviews.
      </div>

      <form
        onSubmit={handleLookup}
        className="shadow-surface flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center"
      >
        <div className="w-full sm:w-44">
          <Select
            value={scope}
            onChange={(e) => setScope(e.target.value as "listing" | "seller")}
            aria-label="Review lookup scope"
          >
            <option value="listing">By Listing ID</option>
            <option value="seller">By Seller ID</option>
          </Select>
        </div>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            placeholder="Paste MongoDB ObjectId…"
            className="pl-9 font-mono text-xs"
          />
        </div>
        <Button type="submit" disabled={loading || !targetId.trim()} className="rounded-full px-6">
          {loading ? "Loading…" : "Fetch Reviews"}
        </Button>
      </form>

      {error ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {!searched ? (
        <EmptyState
          icon={<MessageSquare className="size-6" />}
          title="Look up reviews to moderate"
          description="Search by Listing ID or Seller ID to inspect ratings and remove abusive reviews."
        />
      ) : items.length === 0 ? (
        <EmptyState
          compact
          icon={<MessageSquare className="size-5" />}
          title="No reviews found"
          description="No submitted reviews match that identifier."
        />
      ) : (
        <div className="grid gap-3">
          {items.map((rev) => (
            <article
              key={rev.id}
              className="shadow-surface flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border/80 bg-card p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-0.5 text-highlight">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="size-4 fill-current" />
                    ))}
                  </div>
                  <Badge variant="muted">{formatDate(rev.createdAt)}</Badge>
                </div>
                {rev.title ? (
                  <h3 className="mt-2 font-semibold text-heading">{rev.title}</h3>
                ) : null}
                <p className="mt-1 text-sm text-muted-foreground">{rev.comment}</p>
                <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                  Order: {rev.orderId} · Reviewer: {rev.reviewerId}
                </p>
              </div>
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => void handleDelete(rev.id)}
                aria-label="Delete review"
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
