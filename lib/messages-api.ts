import { extractApiError, type ApiErrorPayload } from "@/lib/api"
import { apiFetch } from "@/lib/api-client"

export type ConversationRecord = {
  id: string
  listingId: string
  orderId: string | null
  buyerId: string
  sellerId: string
  viewerRole: "buyer" | "seller"
  unreadCount: number
  lastMessageText: string
  lastMessageAt: string | null
  lastSenderId: string | null
  listing: {
    id: string
    title: string
    slug: string
    image: string
    price: number
    currency: "BDT" | "USD"
    status: string
  } | null
  peer: {
    id: string
    name: string
    image: string
    role: string
  }
  createdAt: string
  updatedAt: string
}

export type MessageRecord = {
  id: string
  conversationId: string
  senderId: string
  body: string
  createdAt: string
}

async function parseJson<T>(res: Response, fallback: string): Promise<T> {
  const payload = (await res.json().catch(() => null)) as T | ApiErrorPayload
  if (!res.ok) {
    throw new Error(extractApiError(payload as ApiErrorPayload, fallback).message)
  }
  return payload as T
}

export const messagesApi = {
  async listConversations(): Promise<ConversationRecord[]> {
    const res = await apiFetch("/api/messages/conversations")
    return (
      (await parseJson<{ data?: ConversationRecord[] }>(
        res,
        "Could not load conversations."
      )).data ?? []
    )
  },

  async startConversation(input: {
    listingId: string
    orderId?: string
    initialMessage?: string
  }): Promise<ConversationRecord> {
    const res = await apiFetch("/api/messages/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
    return (
      await parseJson<{ data: ConversationRecord }>(
        res,
        "Could not start conversation."
      )
    ).data
  },

  async getConversationDetail(id: string): Promise<{
    conversation: ConversationRecord
    messages: MessageRecord[]
  }> {
    const res = await apiFetch(
      `/api/messages/conversations/${encodeURIComponent(id)}`
    )
    return (
      await parseJson<{
        data: { conversation: ConversationRecord; messages: MessageRecord[] }
      }>(res, "Could not load conversation.")
    ).data
  },

  async sendMessage(conversationId: string, body: string): Promise<MessageRecord> {
    const res = await apiFetch(
      `/api/messages/conversations/${encodeURIComponent(conversationId)}/messages`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      }
    )
    return (
      await parseJson<{ data: MessageRecord }>(res, "Could not send message.")
    ).data
  },

  async markRead(conversationId: string): Promise<void> {
    const res = await apiFetch(
      `/api/messages/conversations/${encodeURIComponent(conversationId)}/read`,
      { method: "PATCH" }
    )
    await parseJson(res, "Could not mark conversation read.")
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiFetch("/api/messages/unread-count")
    const payload = await parseJson<{ data?: { unreadCount: number } }>(
      res,
      "Could not load unread messages count."
    )
    return payload.data?.unreadCount ?? 0
  },
}
