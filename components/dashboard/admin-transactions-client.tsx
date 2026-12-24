"use client"

import * as React from "react"
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileDown,
  RotateCcw,
} from "lucide-react"
import { toast } from "sonner"

import { PaymentStatusBadge } from "@/components/dashboard/dashboard-widgets"
import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FormField } from "@/components/ui/form-field"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { PaginationMeta } from "@/lib/api"
import { dashboardApi, type PaymentRecord } from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"
import { formatMoney } from "@/lib/marketplace-api"

const DEFAULT_META: PaginationMeta = { page: 1, limit: 12, total: 0, pages: 1 }

export function AdminTransactionsClient() {
  const [items, setItems] = React.useState<PaymentRecord[]>([])
  const [meta, setMeta] = React.useState<PaginationMeta>(DEFAULT_META)
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const [refundTarget, setRefundTarget] = React.useState<PaymentRecord | null>(
    null
  )
  const [refundReason, setRefundReason] = React.useState("")
  const [refunding, setRefunding] = React.useState(false)

  const fetchPayments = React.useCallback(async () => {
    return dashboardApi.listPayments({
      status: statusFilter === "all" ? undefined : statusFilter,
      page,
      limit: 12,
    })
  }, [page, statusFilter])

  React.useEffect(() => {
    let active = true
    fetchPayments()
      .then((res) => {
        if (!active) return
        setError(null)
        setItems(res.items)
        setMeta(res.meta)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Could not load transactions."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchPayments])

  async function changeStatus(
    payment: PaymentRecord,
    nextStatus: PaymentRecord["status"]
  ) {
    if (nextStatus === "refunded") {
      setRefundTarget(payment)
      setRefundReason("")
      return
    }
    setBusyId(payment.id)
    try {
      await dashboardApi.updatePaymentStatus(payment.id, nextStatus)
      toast.success(`Payment marked as ${nextStatus}.`)
      const fresh = await fetchPayments()
      setItems(fresh.items)
      setMeta(fresh.meta)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.")
    } finally {
      setBusyId(null)
    }
  }

  async function submitRefund(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!refundTarget) return
    if (refundReason.trim().length < 5) {
      toast.error("Please enter a refund reason (at least 5 characters).")
      return
    }
    setRefunding(true)
    try {
      await dashboardApi.refundPayment(refundTarget.id, refundReason.trim())
      toast.success("Refund processed and order updated.")
      setRefundTarget(null)
      setRefundReason("")
      const fresh = await fetchPayments()
      setItems(fresh.items)
      setMeta(fresh.meta)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Refund failed.")
    } finally {
      setRefunding(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="w-44">
          <Select
            value={statusFilter}
            aria-label="Filter transactions by status"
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
          {meta.total} {meta.total === 1 ? "transaction" : "transactions"}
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
          title="No transactions yet"
          description="Payment transactions initiated on orders will appear here."
        />
      ) : (
        <div className="shadow-surface overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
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
                          {p.refundReason ? ` · ${p.refundReason}` : ""}
                        </p>
                      ) : null}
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
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {p.status === "paid" || p.status === "refunded" ? (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            disabled={busyId === p.id}
                            aria-label={`Download PDF receipt for ${p.transactionId}`}
                            onClick={() => {
                              setBusyId(p.id)
                              dashboardApi
                                .downloadPaymentReceipt(p.id, p.orderNumber)
                                .then(() => toast.success("PDF receipt downloaded."))
                                .catch((err) =>
                                  toast.error(
                                    err instanceof Error
                                      ? err.message
                                      : "Could not download receipt."
                                  )
                                )
                                .finally(() => setBusyId(null))
                            }}
                            className="rounded-full"
                          >
                            <FileDown className="size-4" />
                          </Button>
                        ) : null}
                        {p.status === "paid" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busyId === p.id}
                            onClick={() => {
                              setRefundTarget(p)
                              setRefundReason("")
                            }}
                            className="h-8 rounded-full text-xs"
                          >
                            <RotateCcw className="size-3.5" />
                            Refund
                          </Button>
                        ) : null}
                        <div className="w-28">
                          <Select
                            value={p.status}
                            disabled={
                              busyId === p.id || p.status === "refunded"
                            }
                            aria-label={`Status for ${p.transactionId}`}
                            onChange={(e) =>
                              void changeStatus(
                                p,
                                e.target.value as PaymentRecord["status"]
                              )
                            }
                            className="h-8 text-xs"
                          >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                          </Select>
                        </div>
                      </div>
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

      <Dialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => {
          if (!open && !refunding) {
            setRefundTarget(null)
            setRefundReason("")
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Issue refund</DialogTitle>
            <DialogDescription>
              Refund{" "}
              <span className="font-mono font-semibold text-heading">
                {refundTarget?.transactionId}
              </span>
              {refundTarget
                ? ` (${formatMoney(refundTarget.amount, refundTarget.currency)})`
                : ""}
              . Stripe refunds are dispatched server-side when a payment
              intent ID is recorded.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitRefund} className="space-y-4">
            <FormField id="refund-reason" label="Refund reason" required>
              <Textarea
                id="refund-reason"
                required
                rows={3}
                minLength={5}
                maxLength={400}
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="e.g. Item arrived damaged or seller cancelled shipment"
              />
            </FormField>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={refunding}
                onClick={() => {
                  setRefundTarget(null)
                  setRefundReason("")
                }}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={refunding}
                className="rounded-full"
              >
                {refunding ? "Processing…" : "Confirm Refund"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
