"use client"

import * as React from "react"
import Link from "next/link"
import {
  Clock,
  Eye,
  Package,
  Plus,
  Star,
  TrendingUp,
} from "lucide-react"

import {
  ActivityBarChart,
  StatusDonutChart,
} from "@/components/dashboard/dashboard-charts"
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  StatCard,
} from "@/components/dashboard/dashboard-widgets"
import { PageLoadingState } from "@/components/feedback/loading-state"
import { Badge } from "@/components/ui/badge"
import { ButtonLink } from "@/components/ui/button-link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { AuthUser } from "@/lib/auth-types"
import { dashboardApi, type SellerSummary } from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"
import { formatMoney } from "@/lib/marketplace-api"
import { sellerStatusLabels } from "@/lib/roles"

export function SellerOverviewClient({ user }: { user: AuthUser }) {
  const [data, setData] = React.useState<SellerSummary | null>(null)
  const [loading, setLoading] = React.useState(
    user.role === "admin" || user.sellerStatus === "approved"
  )
  const [error, setError] = React.useState<string | null>(null)

  const approved = user.role === "admin" || user.sellerStatus === "approved"

  React.useEffect(() => {
    if (!approved) return
    let active = true
    dashboardApi
      .getSellerSummary()
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof Error
              ? err.message
              : "Could not load seller analytics."
          )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [approved])

  if (!approved) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-highlight/35 bg-accent/50 p-6">
          <Badge variant={user.sellerStatus === "rejected" ? "destructive" : "warning"}>
            <Clock aria-hidden="true" />
            {sellerStatusLabels[user.sellerStatus] || "Approval Required"}
          </Badge>
          <h2 className="mt-3 font-heading text-xl font-semibold text-heading">
            {user.sellerStatus === "rejected"
              ? "Your seller application was rejected"
              : "Your seller account is pending admin approval"}
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
            While awaiting approval you can still browse and purchase items
            from your Purchases tab. Creating listings and seller analytics
            unlock automatically once approved.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <ButtonLink href="/become-a-seller" className="rounded-full px-5">
              View Application Status
            </ButtonLink>
            <ButtonLink
              href="/dashboard/seller/purchases"
              variant="outline"
              className="rounded-full px-5"
            >
              My Purchases
            </ButtonLink>
          </div>
        </div>
      </div>
    )
  }

  if (loading) return <PageLoadingState title="Loading seller analytics…" />
  if (error || !data) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        {error ?? "Unable to load seller overview."}
      </p>
    )
  }

  const listingStatusData = [
    { name: "Active", value: data.listingsByStatus.active ?? 0, color: "var(--chart-3)" },
    { name: "Pending", value: data.listingsByStatus.pending ?? 0, color: "var(--chart-2)" },
    { name: "Sold", value: data.listingsByStatus.sold ?? 0, color: "var(--chart-1)" },
    { name: "Rejected", value: data.listingsByStatus.rejected ?? 0, color: "var(--destructive)" },
  ]

  const monthlySeries = data.monthlyRevenue.map((row) => ({
    label: row.month,
    value: row.revenue,
  }))

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatMoney(data.totals.totalRevenue, "BDT")}
          hint={`${data.totals.orders} sales orders`}
          icon={<TrendingUp className="size-4" />}
        />
        <StatCard
          label="Active Listings"
          value={data.totals.activeListings}
          hint={`${data.totals.pendingListings} pending · ${data.totals.soldListings} sold`}
          icon={<Package className="size-4" />}
        />
        <StatCard
          label="Total Views"
          value={data.totals.totalViews}
          hint="Across all listings"
          icon={<Eye className="size-4" />}
        />
        <StatCard
          label="Seller Rating"
          value={
            data.totals.ratingCount > 0
              ? data.totals.ratingAverage.toFixed(1)
              : "New"
          }
          hint={`${data.totals.ratingCount} buyer reviews`}
          icon={<Star className="size-4" />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ActivityBarChart
          title="Monthly revenue"
          description="Paid order revenue grouped by month (BDT)."
          data={monthlySeries}
          emptyMessage="No paid sales yet."
        />
        <StatusDonutChart
          title="Listings by status"
          description="Live distribution of your seller inventory."
          data={listingStatusData}
          emptyMessage="No listings created yet."
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Recent sales orders</CardTitle>
          <div className="flex gap-2">
            <ButtonLink href="/dashboard/seller/listings" size="sm" className="rounded-full">
              <Plus className="size-3.5" />
              Manage Listings
            </ButtonLink>
            <ButtonLink href="/dashboard/seller/sales" variant="outline" size="sm" className="rounded-full">
              All Sales
            </ButtonLink>
          </div>
        </CardHeader>
        <CardContent>
          {data.recentOrders.length === 0 ? (
            <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              No sales orders yet.
            </p>
          ) : (
            <ul className="divide-y divide-border/70">
              {data.recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <Link
                      href={`/dashboard/user/orders/${order.id}`}
                      className="text-sm font-semibold text-heading hover:text-primary"
                    >
                      {order.listingTitle}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {order.orderNumber} · {formatDate(order.createdAt)}
                    </p>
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
    </div>
  )
}
