"use client"

import * as React from "react"
import Link from "next/link"
import {
  Bell,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Mail,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import type { PaginationMeta } from "@/lib/api"
import { formatRelativeDate } from "@/lib/marketplace-api"
import {
  notificationsApi,
  type NotificationRecord,
} from "@/lib/notifications-api"
import { cn } from "@/lib/utils"

const DEFAULT_META: PaginationMeta = { page: 1, limit: 15, total: 0, pages: 1 }

export function NotificationsClient() {
  const [items, setItems] = React.useState<NotificationRecord[]>([])
  const [meta, setMeta] = React.useState<PaginationMeta>(DEFAULT_META)
  const [unreadCount, setUnreadCount] = React.useState(0)
  const [filter, setFilter] = React.useState<"all" | "unread">("all")
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const load = React.useCallback(async () => {
    return notificationsApi.list({
      unreadOnly: filter === "unread",
      page,
      limit: 15,
    })
  }, [filter, page])

  React.useEffect(() => {
    let active = true
    load()
      .then((res) => {
        if (!active) return
        setError(null)
        setItems(res.items)
        setMeta(res.meta)
        setUnreadCount(res.unreadCount)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Could not load notifications."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [load])

  async function handleMarkRead(id: string) {
    try {
      await notificationsApi.markRead(id)
      const res = await load()
      setItems(res.items)
      setMeta(res.meta)
      setUnreadCount(res.unreadCount)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.")
    }
  }

  async function handleMarkAllRead() {
    setBusy(true)
    try {
      await notificationsApi.markAllRead()
      toast.success("All notifications marked as read.")
      const res = await load()
      setItems(res.items)
      setMeta(res.meta)
      setUnreadCount(res.unreadCount)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.")
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await notificationsApi.remove(id)
      const res = await load()
      setItems(res.items)
      setMeta(res.meta)
      setUnreadCount(res.unreadCount)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.")
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-40">
            <Select
              value={filter}
              aria-label="Filter notifications"
              onChange={(e) => {
                setLoading(true)
                setPage(1)
                setFilter(e.target.value as "all" | "unread")
              }}
            >
              <option value="all">All updates</option>
              <option value="unread">Unread only</option>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground">
            {unreadCount} unread
          </span>
        </div>

        {unreadCount > 0 ? (
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void handleMarkAllRead()}
            className="rounded-full"
          >
            <CheckCheck className="size-4" />
            Mark all read
          </Button>
        ) : null}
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
          icon={<Bell className="size-6" />}
          title="No notifications yet"
          description="Order updates, payment confirmations, moderation decisions, and messages will appear here."
        />
      ) : (
        <div className="shadow-surface overflow-hidden rounded-2xl border border-border/80 bg-card">
          <ul className="divide-y divide-border/70">
            {items.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-start sm:justify-between",
                  !item.isRead && "bg-secondary/25"
                )}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.isRead ? (
                      <span className="size-2 shrink-0 rounded-full bg-primary" />
                    ) : null}
                    <p className="text-sm font-semibold text-heading">
                      {item.title}
                    </p>
                    {item.emailStatus === "sent" ? (
                      <Badge variant="secondary" className="gap-1 text-[10px]">
                        <Mail className="size-2.5" />
                        Emailed
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-sm text-muted-foreground">{item.message}</p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
                    <span>{formatRelativeDate(item.createdAt)}</span>
                    {item.link ? (
                      <Link
                        href={item.link}
                        onClick={() => {
                          if (!item.isRead) void handleMarkRead(item.id)
                        }}
                        className="font-semibold text-primary hover:underline"
                      >
                        Open →
                      </Link>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {!item.isRead ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleMarkRead(item.id)}
                      className="rounded-full text-xs"
                    >
                      Mark read
                    </Button>
                  ) : null}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete notification"
                    onClick={() => void handleDelete(item.id)}
                    className="rounded-full text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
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
