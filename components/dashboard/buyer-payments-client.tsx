"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, CreditCard, FileDown } from "lucide-react"
import { toast } from "sonner"

import { PaymentStatusBadge } from "@/components/dashboard/dashboard-widgets"
import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Select } from "@/components/ui/select"
import type { PaginationMeta } from "@/lib/api"
import { dashboardApi, type PaymentRecord } from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"
import { formatMoney } from "@/lib/marketplace-api"

const DEFAULT_META: PaginationMeta = { page: 1, limit: 12, total: 0, pages: 1 }

export function BuyerPaymentsClient() {
  const [items, setItems] = React.useState<PaymentRecord[]>([])
  const [meta, setMeta] = React.useState<PaginationMeta>(DEFAULT_META)
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  async function handleReceipt(p: PaymentRecord) {
    setDownloadingId(p.id)
    try {
      await dashboardApi.downloadPaymentReceipt(p.id, p.orderNumber)
      toast.success("PDF receipt downloaded.")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not download receipt."
      )
    } finally {
      setDownloadingId(null)
    }
  }

  React.useEffect(() => {
    let active = true
    dashboardApi
      .listMyPayments({
        status: statusFilter === "all" ? undefined : statusFilter,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return
        setError(null)
        setItems(res.items)
        setMeta(res.meta)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : "Could not load payment history."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [page, statusFilter])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="w-44">
          <Select
            value={statusFilter}
            aria-label="Filter payments by status"
            onChange={(e) => {
              setLoading(true)
              setPage(1)
              setStatusFilter(e.target.value)
            }}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </Select>
        </div>
        <span className="text-xs text-muted-foreground">
          {meta.total} {meta.total === 1 ? "payment" : "payments"}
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
          icon={<CreditCard className="size-6" />}
          title="No payments yet"
          description="Payments you make through Stripe Checkout will appear here."
          actions={
            <ButtonLink href="/listings" className="rounded-full">
              Browse Listings
            </ButtonLink>
          }
        />
      ) : (
        <div className="shadow-surface overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/25">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-medium text-heading">
                        {p.transactionId}
                      </p>
                      {p.refundRefId ? (
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          Refund: {p.refundRefId}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/user/orders/${encodeURIComponent(p.orderId)}`}
                        className="font-mono text-xs font-semibold text-primary hover:underline"
                      >
                        {p.orderNumber || "View order"}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold uppercase text-muted-foreground">
                      {p.method}
                    </td>
                    <td className="px-4 py-3 font-semibold text-heading tabular-nums">
                      {formatMoney(p.amount, p.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentStatusBadge
                        status={p.status === "pending" ? "unpaid" : p.status}
                      />
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                      {formatDate(p.paidAt ?? p.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.status === "paid" || p.status === "refunded" ? (
                        <Button
                          variant="outline"
                          size="xs"
                          disabled={downloadingId === p.id}
                          onClick={() => void handleReceipt(p)}
                          className="rounded-full"
                        >
                          <FileDown className="size-3.5" />
                          PDF
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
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
