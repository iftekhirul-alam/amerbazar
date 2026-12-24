"use client"

import * as React from "react"
import Link from "next/link"
import {
  CheckCircle2,
  Heart,
  MessageSquare,
  ShoppingBag,
  Store,
  Wallet,
} from "lucide-react"

import {
  OrderStatusBadge,
  PaymentStatusBadge,
  StatCard,
} from "@/components/dashboard/dashboard-widgets"
import { PageLoadingState } from "@/components/feedback/loading-state"
import { ButtonLink } from "@/components/ui/button-link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { dashboardApi, type BuyerSummary } from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"
import { formatMoney } from "@/lib/marketplace-api"

export function BuyerOverviewClient() {
  const [data, setData] = React.useState<BuyerSummary | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let active = true
    dashboardApi
      .getBuyerSummary()
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof Error ? err.message : "Could not load buyer summary."
          )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) return <PageLoadingState title="Loading buyer overview…" />
  if (error || !data) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        {error ?? "Unable to load summary."}
      </p>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={data.totals.orders}
          hint={`${data.totals.activeOrders} active`}
          icon={<ShoppingBag className="size-4" />}
        />
        <StatCard
          label="Delivered"
          value={data.totals.deliveredOrders}
          hint="Ready for reviews"
          icon={<CheckCircle2 className="size-4" />}
        />
        <StatCard
          label="Total Spent"
          value={formatMoney(data.totals.totalSpent, "BDT")}
          hint="Paid orders only"
          icon={<Wallet className="size-4" />}
        />
        <StatCard
          label="Saved / Reviews"
          value={`${data.totals.wishlistCount} / ${data.totals.reviewsWritten}`}
          hint="Wishlist items / reviews"
          icon={<Heart className="size-4" />}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Recent orders</CardTitle>
          <ButtonLink href="/dashboard/user/orders" variant="link" size="sm">
            View all
          </ButtonLink>
        </CardHeader>
        <CardContent>
          {data.recentOrders.length === 0 ? (
            <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              You haven&apos;t placed any orders yet.{" "}
              <Link href="/listings" className="font-semibold text-primary hover:underline">
                Browse Listings
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {data.recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element -- dynamic listing image */}
                    <img
                      src={order.listingImage}
                      alt={order.listingTitle}
                      className="size-11 shrink-0 rounded-lg bg-muted object-cover"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/user/orders/${order.id}`}
                        className="line-clamp-1 text-sm font-semibold text-heading hover:text-primary"
                      >
                        {order.listingTitle}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {order.orderNumber} · {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                    <span className="font-semibold tabular-nums">
                      {formatMoney(order.amount, order.currency)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/user/reviews"
          className="shadow-surface card-interactive flex items-center gap-3.5 rounded-2xl border border-border/80 bg-card p-5"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
            <MessageSquare className="size-5" />
          </span>
          <div>
            <p className="font-semibold text-heading">Manage Reviews</p>
            <p className="text-xs text-muted-foreground">
              Review sellers from your delivered orders.
            </p>
          </div>
        </Link>
        <Link
          href="/become-a-seller"
          className="shadow-surface card-interactive flex items-center gap-3.5 rounded-2xl border border-border/80 bg-card p-5"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
            <Store className="size-5" />
          </span>
          <div>
            <p className="font-semibold text-heading">Become a Seller</p>
            <p className="text-xs text-muted-foreground">
              Apply or check your seller approval status.
            </p>
          </div>
        </Link>
      </div>
    </div>
  )
}
