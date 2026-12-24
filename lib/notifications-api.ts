import {
  extractApiError,
  type ApiErrorPayload,
  type PaginationMeta,
} from "@/lib/api"
import { apiFetch } from "@/lib/api-client"

export type NotificationRecord = {
  id: string
  userId: string
  type:
    | "order_placed"
    | "payment_paid"
    | "order_shipped"
    | "order_delivered"
    | "order_cancelled"
    | "order_refunded"
    | "listing_approved"
    | "listing_rejected"
    | "seller_approved"
    | "seller_rejected"
    | "new_message"
  title: string
  message: string
  link: string
  isRead: boolean
  readAt: string | null
  emailStatus: "sent" | "skipped" | "failed" | "none"
  createdAt: string
}

const DEFAULT_META: PaginationMeta = { page: 1, limit: 20, total: 0, pages: 1 }

async function parseJson<T>(res: Response, fallback: string): Promise<T> {
  const payload = (await res.json().catch(() => null)) as T | ApiErrorPayload
  if (!res.ok) {
    throw new Error(extractApiError(payload as ApiErrorPayload, fallback).message)
  }
  return payload as T
}

export const notificationsApi = {
  async list(params: { unreadOnly?: boolean; page?: number; limit?: number } = {}) {
    const sp = new URLSearchParams()
    if (params.unreadOnly) sp.set("unreadOnly", "true")
    if (params.page) sp.set("page", String(params.page))
    if (params.limit) sp.set("limit", String(params.limit))
    const qs = sp.toString()
    const res = await apiFetch(`/api/notifications${qs ? `?${qs}` : ""}`)
    const payload = await parseJson<{
      data?: NotificationRecord[]
      meta?: PaginationMeta
      unreadCount?: number
    }>(res, "Could not load notifications.")
    return {
      items: payload.data ?? [],
      meta: payload.meta ?? DEFAULT_META,
      unreadCount: payload.unreadCount ?? 0,
    }
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiFetch("/api/notifications/unread-count")
    const payload = await parseJson<{ data?: { unreadCount: number } }>(
      res,
      "Could not load unread count."
    )
    return payload.data?.unreadCount ?? 0
  },

  async markRead(id: string): Promise<NotificationRecord> {
    const res = await apiFetch(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: "PATCH",
    })
    return (await parseJson<{ data: NotificationRecord }>(res, "Could not mark read.")).data
  },

  async markAllRead(): Promise<number> {
    const res = await apiFetch("/api/notifications/read-all", { method: "PATCH" })
    const payload = await parseJson<{ data?: { updatedCount: number } }>(
      res,
      "Could not mark notifications read."
    )
    return payload.data?.updatedCount ?? 0
  },

  async remove(id: string): Promise<void> {
    const res = await apiFetch(`/api/notifications/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
    await parseJson(res, "Could not delete notification.")
  },
}
