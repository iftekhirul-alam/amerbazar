"use client"

import * as React from "react"
import Link from "next/link"
import { MessageSquare, Star } from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import { Badge } from "@/components/ui/badge"
import { ButtonLink } from "@/components/ui/button-link"
import { dashboardApi, type OrderRecord, type ReviewRecord } from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"

/**
 * Displays delivered buyer orders ready to review plus any reviews found
 * against their listing IDs. Note: `GET /api/reviews/me` is documented as a
 * missing backend endpoint for faster single-request review history loading.
 */
export function BuyerReviewsClient({ userId }: { userId: string }) {
  const [deliveredOrders, setDeliveredOrders] = React.useState<OrderRecord[]>([])
  const [reviews, setReviews] = React.useState<ReviewRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let active = true
    dashboardApi
      .listMyOrders({ status: "delivered", limit: 50 })
      .then(async (res) => {
        if (!active) return
        setDeliveredOrders(res.items)
        const listingIds = Array.from(new Set(res.items.map((o) => o.listingId)))
        const batches = await Promise.all(
          listingIds.map((lid) =>
            dashboardApi.listReviewsByListing(lid).catch(() => [])
          )
        )
        if (!active) return
        setReviews(
          batches.flat().filter((rev) => rev.reviewerId === userId)
        )
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof Error ? err.message : "Could not load reviews."
          )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [userId])

  if (loading) return <TableSkeleton rows={4} />
  if (error) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        {error}
      </p>
    )
  }

  const reviewedOrderIds = new Set(reviews.map((r) => r.orderId))
  const awaiting = deliveredOrders.filter((o) => !reviewedOrderIds.has(o.id))

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold text-heading">
          Delivered orders awaiting review ({awaiting.length})
        </h2>
        {awaiting.length === 0 ? (
          <EmptyState
            compact
            icon={<MessageSquare className="size-5" />}
            title="All caught up"
            description="Once an order is marked delivered, you can submit a review from its order details page."
          />
        ) : (
          <div className="grid gap-3">
            {awaiting.map((order) => (
              <div
                key={order.id}
                className="shadow-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- dynamic listing image */}
                  <img
                    src={order.listingSnapshot.image}
                    alt={order.listingSnapshot.title}
                    className="size-12 shrink-0 rounded-lg bg-muted object-cover"
                  />
                  <div className="min-w-0">
                    <p className="line-clamp-1 text-sm font-semibold text-heading">
                      {order.listingSnapshot.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.orderNumber} · Delivered {formatDate(order.updatedAt)}
                    </p>
                  </div>
                </div>
                <ButtonLink
                  href={`/dashboard/user/orders/${order.id}`}
                  size="sm"
                  className="rounded-full"
                >
                  Write Review
                </ButtonLink>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold text-heading">
          Submitted reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-card/50 p-5 text-sm text-muted-foreground">
            No submitted reviews yet.
          </p>
        ) : (
          <div className="grid gap-3">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="shadow-surface rounded-2xl border border-border/80 bg-card p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-highlight">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="size-4 fill-current" />
                    ))}
                  </div>
                  <Badge variant="muted">{formatDate(rev.createdAt)}</Badge>
                </div>
                {rev.title ? (
                  <h3 className="mt-2 font-semibold text-heading">{rev.title}</h3>
                ) : null}
                <p className="mt-1 text-sm text-muted-foreground">
                  {rev.comment}
                </p>
                <Link
                  href={`/dashboard/user/orders/${rev.orderId}`}
                  className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
                >
                  View order
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
