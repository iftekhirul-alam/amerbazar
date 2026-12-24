"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react"

import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/dashboard-widgets"
import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import type { PaginationMeta } from "@/lib/api"
import { dashboardApi, type OrderRecord } from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"
import { formatMoney } from "@/lib/marketplace-api"

type Mode = "buyer" | "sales" | "admin"

const DEFAULT_META: PaginationMeta = { page: 1, limit: 12, total: 0, pages: 1 }

export function OrdersTableClient({
  mode,
  detailBasePath = "/dashboard/user/orders",
}: {
  mode: Mode
  detailBasePath?: string
}) {
  const [items, setItems] = React.useState<OrderRecord[]>([])
  const [meta, setMeta] = React.useState<PaginationMeta>(DEFAULT_META)
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let active = true
    const params = {
      status: statusFilter === "all" ? undefined : statusFilter,
      page,
      limit: 12,
    }
    const req =
      mode === "sales"
        ? dashboardApi.listSalesOrders(params)
        : mode === "admin"
          ? dashboardApi.listAdminOrders(params)
          : dashboardApi.listMyOrders(params)

    req
      .then((res) => {
        if (!active) return
        setError(null)
        setItems(res.items)
        setMeta(res.meta)
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof Error ? err.message : "Could not load orders.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [mode, page, statusFilter])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-48">
          <Select
            value={statusFilter}
            aria-label="Filter orders by status"
            onChange={(e) => {
              setLoading(true)
              setPage(1)
              setStatusFilter(e.target.value)
            }}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </Select>
        </div>
        <span className="text-xs text-muted-foreground">
          {meta.total} {meta.total === 1 ? "order" : "orders"}
        </span>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="size-6" aria-hidden="true" />}
          title={
            mode === "sales" ? "No sales orders yet" : "No orders found"
          }
          description={
            mode === "sales"
              ? "Orders placed on your approved listings will show up here."
              : "Orders matching your filter will appear here once placed."
          }
        />
      ) : (
        <div className="shadow-surface overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((order) => (
                  <tr key={order.id} className="hover:bg-muted/25">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element -- dynamic listing snapshot image */}
                        <img
                          src={order.listingSnapshot.image}
                          alt={order.listingSnapshot.title}
                          className="size-11 shrink-0 rounded-lg bg-muted object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold text-primary">
                            {order.orderNumber}
                          </p>
                          <p className="line-clamp-1 font-medium text-heading">
                            {order.listingSnapshot.title}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-heading tabular-nums">
                      {formatMoney(order.amount, order.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`${detailBasePath}/${order.id}`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {meta.pages > 1 ? (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page <= 1}
            onClick={() => {
              setLoading(true)
              setPage((p) => Math.max(1, p - 1))
            }}
            className="rounded-full"
          >
            <ChevronLeft className="size-4" />
            Previous
          </Button>
          <span className="px-3 text-xs font-medium tabular-nums">
            {meta.page} / {meta.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page >= meta.pages}
            onClick={() => {
              setLoading(true)
              setPage((p) => p + 1)
            }}
            className="rounded-full"
          >
            Next
            <ChevronRight className="size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  )
}
