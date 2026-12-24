"use client"

import * as React from "react"
import Link from "next/link"
import { Bell, CheckCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatRelativeDate } from "@/lib/marketplace-api"
import {
  notificationsApi,
  type NotificationRecord,
} from "@/lib/notifications-api"
import { cn } from "@/lib/utils"

export function NotificationBell() {
  const [open, setOpen] = React.useState(false)
  const [unreadCount, setUnreadCount] = React.useState(0)
  const [items, setItems] = React.useState<NotificationRecord[]>([])
  const [loading, setLoading] = React.useState(false)

  const refreshCount = React.useCallback(async () => {
    try {
      const count = await notificationsApi.getUnreadCount()
      setUnreadCount(count)
    } catch {
      // Ignore transient polling failures
    }
  }, [])

  React.useEffect(() => {
    let active = true
    notificationsApi
      .getUnreadCount()
      .then((count) => {
        if (active) setUnreadCount(count)
      })
      .catch(() => {})

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshCount()
      }
    }, 60_000)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [refreshCount])

  async function loadRecent() {
    setLoading(true)
    try {
      const res = await notificationsApi.list({ limit: 6 })
      setItems(res.items)
      setUnreadCount(res.unreadCount)
    } catch {
      // Keep previous list on error
    } finally {
      setLoading(false)
    }
  }

  async function handleMarkAll() {
    try {
      await notificationsApi.markAllRead()
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
    } catch {
      // ignore
    }
  }

  async function handleItemClick(item: NotificationRecord) {
    if (!item.isRead) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
      )
      setUnreadCount((c) => Math.max(0, c - 1))
      notificationsApi.markRead(item.id).catch(() => {})
    }
    setOpen(false)
  }

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) void loadRecent()
      }}
    >
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
            className="relative rounded-full"
          />
        }
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-highlight px-1 text-[10px] leading-4 font-bold text-white tabular-nums">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <p className="text-sm font-semibold text-heading">Notifications</p>
          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={() => void handleMarkAll()}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </button>
          ) : null}
        </div>
        <DropdownMenuSeparator className="my-0" />

        <div className="max-h-80 overflow-y-auto">
          {loading ? (
            <p className="px-4 py-6 text-center text-xs text-muted-foreground">
              Loading notifications…
            </p>
          ) : items.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-muted-foreground">
              You&apos;re all caught up!
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.link || "/dashboard/notifications"}
                    onClick={() => void handleItemClick(item)}
                    className={cn(
                      "block px-3.5 py-2.5 transition-colors hover:bg-muted/60",
                      !item.isRead && "bg-secondary/30"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-heading">
                        {item.title}
                      </p>
                      {!item.isRead ? (
                        <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                      {item.message}
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {formatRelativeDate(item.createdAt)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <DropdownMenuSeparator className="my-0" />
        <Link
          href="/dashboard/notifications"
          onClick={() => setOpen(false)}
          className="block py-2.5 text-center text-xs font-semibold text-primary hover:bg-muted/40"
        >
          View all notifications
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
