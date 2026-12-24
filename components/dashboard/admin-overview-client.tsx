"use client"

import * as React from "react"
import Link from "next/link"
import {
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  TrendingUp,
  Users,
} from "lucide-react"

import {
  ActivityBarChart,
  StatusDonutChart,
} from "@/components/dashboard/dashboard-charts"
import { StatCard } from "@/components/dashboard/dashboard-widgets"
import { PageLoadingState } from "@/components/feedback/loading-state"
import { Badge } from "@/components/ui/badge"
import { dashboardApi, type AdminSummary } from "@/lib/dashboard-api"
import { formatMoney } from "@/lib/marketplace-api"

export function AdminOverviewClient() {
  const [data, setData] = React.useState<AdminSummary | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let active = true
    dashboardApi
      .getAdminSummary()
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof Error
              ? err.message
              : "Could not load platform analytics."
          )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) return <PageLoadingState title="Loading platform analytics…" />
  if (error || !data) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        {error ?? "Unable to load admin summary."}
      </p>
    )
  }

  const usersChart = [
    { name: "Buyers", value: data.usersByRole.user ?? 0, color: "var(--chart-1)" },
    { name: "Sellers", value: data.usersByRole.seller ?? 0, color: "var(--chart-2)" },
    { name: "Admins", value: data.usersByRole.admin ?? 0, color: "var(--chart-5)" },
  ]

  const listingsChart = [
    { name: "Active", value: data.listingsByStatus.active ?? 0, color: "var(--chart-3)" },
    { name: "Pending", value: data.listingsByStatus.pending ?? 0, color: "var(--chart-2)" },
    { name: "Sold", value: data.listingsByStatus.sold ?? 0, color: "var(--chart-1)" },
    { name: "Rejected", value: data.listingsByStatus.rejected ?? 0, color: "var(--destructive)" },
  ]

  const volumeSeries = data.monthlyVolume.map((row) => ({
    label: row.month,
    value: row.volume,
  }))

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Gross Volume (GMV)"
          value={formatMoney(data.totals.grossMerchandiseVolume, "BDT")}
          hint={`${data.totals.paidPaymentsCount} paid transactions`}
          icon={<TrendingUp className="size-4" />}
        />
        <StatCard
          label="Total Users"
          value={data.totals.users}
          hint={`${data.totals.buyers} buyers · ${data.totals.sellers} sellers`}
          icon={<Users className="size-4" />}
        />
        <StatCard
          label="Listings"
          value={data.totals.listings}
          hint={`${data.totals.activeListings} active · ${data.totals.pendingListings} pending`}
          icon={<Package className="size-4" />}
        />
        <StatCard
          label="Orders & Reviews"
          value={`${data.totals.orders} / ${data.totals.reviews}`}
          hint={`${data.totals.activeCategories} active categories`}
          icon={<ShoppingBag className="size-4" />}
        />
      </div>

      {/* Pending queues */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/admin/sellers"
          className="shadow-surface card-interactive flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-5"
        >
          <div className="flex items-center gap-3.5">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-highlight">
              <Store className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-heading">Seller applications</p>
              <p className="text-xs text-muted-foreground">
                Review pending seller requests
              </p>
            </div>
          </div>
          <Badge variant={data.totals.pendingSellerApplications > 0 ? "warning" : "muted"}>
            {data.totals.pendingSellerApplications} pending
          </Badge>
        </Link>

        <Link
          href="/dashboard/admin/listings"
          className="shadow-surface card-interactive flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-5"
        >
          <div className="flex items-center gap-3.5">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-heading">Listing moderation</p>
              <p className="text-xs text-muted-foreground">
                Approve or reject pending listings
              </p>
            </div>
          </div>
          <Badge variant={data.totals.pendingListings > 0 ? "warning" : "muted"}>
            {data.totals.pendingListings} pending
          </Badge>
        </Link>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ActivityBarChart
          title="Monthly paid volume (BDT)"
          description="Verified order volume across the platform."
          data={volumeSeries}
          emptyMessage="No paid orders recorded yet."
        />
        <StatusDonutChart
          title="Listings by status"
          description="Moderation and availability breakdown."
          data={listingsChart}
          emptyMessage="No listings yet."
        />
      </div>

      <StatusDonutChart
        title="Accounts by role"
        description="Distribution of buyers, sellers, and administrators."
        data={usersChart}
        emptyMessage="No users yet."
      />
    </div>
  )
}
