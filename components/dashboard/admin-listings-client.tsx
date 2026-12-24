"use client"

import * as React from "react"
import Link from "next/link"
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import {
  ConditionBadge,
  ListingStatusBadge,
  type ListingStatus,
} from "@/components/marketplace/status-badges"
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
import { formatMoney, marketplaceApi } from "@/lib/marketplace-api"
import type { ListingRecord } from "@/lib/marketplace-types"
import { cn } from "@/lib/utils"

const DEFAULT_META: PaginationMeta = { page: 1, limit: 12, total: 0, pages: 1 }

export function AdminListingsClient() {
  const [items, setItems] = React.useState<ListingRecord[]>([])
  const [meta, setMeta] = React.useState<PaginationMeta>(DEFAULT_META)
  const [statusFilter, setStatusFilter] = React.useState<ListingStatus | "all">(
    "pending"
  )
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const [rejectTarget, setRejectTarget] = React.useState<ListingRecord | null>(
    null
  )
  const [rejectReason, setRejectReason] = React.useState("")

  const fetchItems = React.useCallback(async () => {
    return marketplaceApi.listAdminListings({
      status: statusFilter === "all" ? undefined : statusFilter,
      page,
      limit: 12,
    })
  }, [page, statusFilter])

  React.useEffect(() => {
    let active = true
    fetchItems()
      .then((res) => {
        if (!active) return
        setError(null)
        setItems(res.items)
        setMeta(res.meta)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Could not load admin listings."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchItems])

  async function refresh() {
    const res = await fetchItems()
    setItems(res.items)
    setMeta(res.meta)
  }

  async function handleApprove(item: ListingRecord) {
    setBusyId(item.id)
    try {
      await marketplaceApi.moderateListing(item.id, "active")
      toast.success(`Approved "${item.title}".`)
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed.")
    } finally {
      setBusyId(null)
    }
  }

  async function handleRejectSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!rejectTarget) return
    setBusyId(rejectTarget.id)
    try {
      await marketplaceApi.moderateListing(
        rejectTarget.id,
        "rejected",
        rejectReason.trim() || undefined
      )
      toast.success(`Rejected "${rejectTarget.title}".`)
      setRejectTarget(null)
      setRejectReason("")
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rejection failed.")
    } finally {
      setBusyId(null)
    }
  }

  async function handleToggleFeature(item: ListingRecord) {
    setBusyId(item.id)
    try {
      await marketplaceApi.setListingFeatured(item.id, !item.isFeatured)
      toast.success(
        item.isFeatured ? "Removed from featured." : "Marked as featured."
      )
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.")
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(item: ListingRecord) {
    setBusyId(item.id)
    try {
      await marketplaceApi.deleteListing(item.id)
      toast.success(`Deleted "${item.title}".`)
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-48">
            <Select
              value={statusFilter}
              aria-label="Filter moderation queue by status"
              onChange={(event) => {
                setLoading(true)
                setPage(1)
                setStatusFilter(event.target.value as ListingStatus | "all")
              }}
            >
              <option value="pending">Pending approval</option>
              <option value="active">Active</option>
              <option value="rejected">Rejected</option>
              <option value="sold">Sold</option>
              <option value="all">All statuses</option>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground">
            {meta.total} {meta.total === 1 ? "item" : "items"}
          </span>
        </div>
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
          title="Moderation queue is clear"
          description="No listings match the selected status right now."
        />
      ) : (
        <div className="shadow-surface overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Condition</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((item) => {
                  const busy = busyId === item.id
                  return (
                    <tr key={item.id} className="hover:bg-muted/25">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element -- dynamic backend image URL */}
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="size-12 shrink-0 rounded-lg bg-muted object-cover"
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/listings/${item.slug}`}
                              className="line-clamp-1 font-semibold text-heading hover:text-primary"
                            >
                              {item.title}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {item.location} · {item.views} views
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-heading tabular-nums">
                        {formatMoney(item.price, item.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <ConditionBadge condition={item.condition} />
                      </td>
                      <td className="px-4 py-3">
                        <ListingStatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {item.status !== "active" && item.status !== "sold" ? (
                            <Button
                              type="button"
                              size="xs"
                              disabled={busy}
                              onClick={() => void handleApprove(item)}
                            >
                              <CheckCircle2 className="size-3.5" />
                              Approve
                            </Button>
                          ) : null}
                          {item.status !== "rejected" && item.status !== "sold" ? (
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              disabled={busy}
                              onClick={() => {
                                setRejectTarget(item)
                                setRejectReason("")
                              }}
                            >
                              <XCircle className="size-3.5" />
                              Reject
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            disabled={busy}
                            onClick={() => void handleToggleFeature(item)}
                            aria-label={
                              item.isFeatured
                                ? "Remove featured"
                                : "Mark as featured"
                            }
                            className={cn(
                              item.isFeatured
                                ? "text-highlight"
                                : "text-muted-foreground"
                            )}
                          >
                            <Sparkles
                              className={cn(
                                "size-4",
                                item.isFeatured && "fill-current"
                              )}
                            />
                          </Button>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            disabled={busy}
                            onClick={() => void handleDelete(item)}
                            aria-label={`Delete ${item.title}`}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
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
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject listing</DialogTitle>
            <DialogDescription>
              Provide an optional reason for rejecting{" "}
              <strong className="text-heading">{rejectTarget?.title}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <FormField id="reject-reason" label="Rejection reason (optional)">
              <Textarea
                id="reject-reason"
                rows={3}
                maxLength={400}
                value={rejectReason}
                onChange={(event) => setRejectReason(event.target.value)}
                placeholder="e.g. Unclear photos or missing condition details."
              />
            </FormField>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={busyId !== null}
              >
                {busyId ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : null}
                Reject Listing
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
