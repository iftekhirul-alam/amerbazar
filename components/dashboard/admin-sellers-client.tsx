"use client"

import * as React from "react"
import { CheckCircle2, Loader2, Store, XCircle } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import { Badge } from "@/components/ui/badge"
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
import {
  dashboardApi,
  type SellerApplicationAdminRecord,
} from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"

export function AdminSellersClient() {
  const [items, setItems] = React.useState<SellerApplicationAdminRecord[]>([])
  const [statusFilter, setStatusFilter] = React.useState("pending")
  const [loading, setLoading] = React.useState(true)
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [rejectTarget, setRejectTarget] =
    React.useState<SellerApplicationAdminRecord | null>(null)
  const [reason, setReason] = React.useState("")

  const fetchApps = React.useCallback(async () => {
    return dashboardApi.listSellerApplications({
      status: statusFilter === "all" ? undefined : statusFilter,
      limit: 25,
    })
  }, [statusFilter])

  React.useEffect(() => {
    let active = true
    fetchApps()
      .then((res) => {
        if (!active) return
        setError(null)
        setItems(res.items)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Could not load applications."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchApps])

  async function refresh() {
    const res = await fetchApps()
    setItems(res.items)
  }

  async function handleApprove(app: SellerApplicationAdminRecord) {
    setBusyId(app.id)
    try {
      await dashboardApi.reviewSellerApplication(app.id, "approved")
      toast.success(`Approved "${app.businessName}".`)
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed.")
    } finally {
      setBusyId(null)
    }
  }

  async function handleReject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!rejectTarget) return
    setBusyId(rejectTarget.id)
    try {
      await dashboardApi.reviewSellerApplication(
        rejectTarget.id,
        "rejected",
        reason.trim() || undefined
      )
      toast.success(`Rejected "${rejectTarget.businessName}".`)
      setRejectTarget(null)
      setReason("")
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rejection failed.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="w-48">
          <Select
            value={statusFilter}
            aria-label="Filter seller applications by status"
            onChange={(e) => {
              setLoading(true)
              setStatusFilter(e.target.value)
            }}
          >
            <option value="pending">Pending review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All applications</option>
          </Select>
        </div>
        <span className="text-xs text-muted-foreground">
          {items.length} {items.length === 1 ? "application" : "applications"}
        </span>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {loading ? (
        <TableSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Store className="size-6" />}
          title="No seller applications"
          description="Pending or reviewed applications matching this filter will appear here."
        />
      ) : (
        <div className="grid gap-4">
          {items.map((app) => (
            <article
              key={app.id}
              className="shadow-surface rounded-2xl border border-border/80 bg-card p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-base font-semibold text-heading">
                      {app.businessName}
                    </h3>
                    <Badge
                      variant={
                        app.status === "approved"
                          ? "success"
                          : app.status === "rejected"
                            ? "destructive"
                            : "warning"
                      }
                      className="capitalize"
                    >
                      {app.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {app.businessDescription}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Submitted {formatDate(app.createdAt)} · User ID:{" "}
                    <span className="font-mono">{app.userId}</span>
                  </p>
                  {app.status === "rejected" && app.rejectionReason ? (
                    <p className="mt-1.5 text-xs text-destructive">
                      Reason: {app.rejectionReason}
                    </p>
                  ) : null}
                </div>

                {app.status === "pending" ? (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={busyId === app.id}
                      onClick={() => void handleApprove(app)}
                      className="rounded-full"
                    >
                      <CheckCircle2 className="size-4" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === app.id}
                      onClick={() => {
                        setRejectTarget(app)
                        setReason("")
                      }}
                      className="rounded-full"
                    >
                      <XCircle className="size-4" />
                      Reject
                    </Button>
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject seller application</DialogTitle>
            <DialogDescription>
              Optionally explain why{" "}
              <strong className="text-heading">
                {rejectTarget?.businessName}
              </strong>{" "}
              was declined.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReject} className="space-y-4">
            <FormField id="app-reject-reason" label="Reason (optional)">
              <Textarea
                id="app-reject-reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Please provide clearer shop details."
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
                {busyId ? <Loader2 className="animate-spin" /> : null}
                Reject
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
