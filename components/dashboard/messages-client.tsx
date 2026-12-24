"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ExternalLink,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
} from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Textarea } from "@/components/ui/textarea"
import { formatMoney, formatRelativeDate } from "@/lib/marketplace-api"
import {
  messagesApi,
  type ConversationRecord,
  type MessageRecord,
} from "@/lib/messages-api"
import { cn } from "@/lib/utils"

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function MessagesClient({ viewerId }: { viewerId: string }) {
  const searchParams = useSearchParams()
  const initialConvoId = searchParams.get("conversation")

  const [conversations, setConversations] = React.useState<ConversationRecord[]>([])
  const [selectedId, setSelectedId] = React.useState<string | null>(initialConvoId)
  const [messages, setMessages] = React.useState<MessageRecord[]>([])
  const [activeConvo, setActiveConvo] = React.useState<ConversationRecord | null>(null)
  const [draft, setDraft] = React.useState("")
  const [loadingList, setLoadingList] = React.useState(true)
  const [loadingThread, setLoadingThread] = React.useState(false)
  const [sending, setSending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const endRef = React.useRef<HTMLDivElement | null>(null)

  const fetchList = React.useCallback(async () => {
    const list = await messagesApi.listConversations()
    setConversations(list)
    return list
  }, [])

  React.useEffect(() => {
    let active = true
    messagesApi
      .listConversations()
      .then((list) => {
        if (!active) return
        setError(null)
        setConversations(list)
        if (!initialConvoId && list.length > 0) {
          setSelectedId(list[0]!.id)
        }
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Could not load messages."
        )
      })
      .finally(() => {
        if (active) setLoadingList(false)
      })
    return () => {
      active = false
    }
  }, [initialConvoId])

  React.useEffect(() => {
    if (!selectedId) return
    let active = true

    const loadDetail = () => {
      messagesApi
        .getConversationDetail(selectedId)
        .then((detail) => {
          if (!active) return
          setActiveConvo(detail.conversation)
          setMessages(detail.messages)
          if (detail.conversation.unreadCount > 0) {
            messagesApi.markRead(selectedId).catch(() => {})
            setConversations((prev) =>
              prev.map((c) => (c.id === selectedId ? { ...c, unreadCount: 0 } : c))
            )
          }
        })
        .catch((err) => {
          if (!active) return
          toast.error(
            err instanceof Error ? err.message : "Could not load thread."
          )
        })
        .finally(() => {
          if (active) setLoadingThread(false)
        })
    }

    loadDetail()

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        loadDetail()
      }
    }, 10_000)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [selectedId])

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function handleSend(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selectedId || !draft.trim() || sending) return
    const text = draft.trim()
    setSending(true)
    try {
      const msg = await messagesApi.sendMessage(selectedId, text)
      setMessages((prev) => [...prev, msg])
      setDraft("")
      await fetchList()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send message.")
    } finally {
      setSending(false)
    }
  }

  if (loadingList) {
    return (
      <div className="flex items-center justify-center rounded-2xl border bg-card py-16 text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" />
        Loading conversations…
      </div>
    )
  }

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        {error}
      </p>
    )
  }

  if (conversations.length === 0) {
    return (
      <EmptyState
        icon={<MessageSquare className="size-6" />}
        title="No messages yet"
        description="Open any marketplace listing and click Message Seller to start a conversation."
        actions={
          <ButtonLink href="/listings" className="rounded-full">
            Browse Listings
          </ButtonLink>
        }
      />
    )
  }

  return (
    <div className="shadow-surface grid h-[min(40rem,calc(100svh-14rem))] min-h-[26rem] overflow-hidden rounded-2xl border border-border/80 bg-card md:grid-cols-[20rem_1fr]">
      {/* Thread list */}
      <aside className="flex flex-col overflow-y-auto border-b border-border/70 md:border-r md:border-b-0">
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Conversations ({conversations.length})
          </p>
          <button
            type="button"
            onClick={() => void fetchList()}
            aria-label="Refresh conversations"
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-heading"
          >
            <RefreshCw className="size-3.5" />
          </button>
        </div>
        <ul className="divide-y divide-border/60">
          {conversations.map((c) => {
            const active = c.id === selectedId
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (c.id !== selectedId) {
                      setLoadingThread(true)
                      setSelectedId(c.id)
                    }
                  }}
                  className={cn(
                    "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40",
                    active && "bg-secondary/45"
                  )}
                >
                  <Avatar className="size-10 shrink-0">
                    {c.peer.image ? <AvatarImage src={c.peer.image} alt="" /> : null}
                    <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
                      {getInitials(c.peer.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-heading">
                        {c.peer.name}
                      </p>
                      {c.unreadCount > 0 ? (
                        <Badge variant="default" className="px-1.5 py-0 text-[10px]">
                          {c.unreadCount}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="truncate text-xs font-medium text-primary">
                      {c.listing?.title ?? "Listing"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {c.lastMessageText || "No messages yet"}
                    </p>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </aside>

      {/* Active thread */}
      <section className="flex min-h-0 flex-col">
        {activeConvo ? (
          <>
            <header className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {activeConvo.listing?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- dynamic listing thumbnail
                  <img
                    src={activeConvo.listing.image}
                    alt={activeConvo.listing.title}
                    className="size-10 shrink-0 rounded-lg bg-muted object-cover"
                  />
                ) : null}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-heading">
                    {activeConvo.peer.name}
                  </p>
                  {activeConvo.listing ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {activeConvo.listing.title} ·{" "}
                      {formatMoney(
                        activeConvo.listing.price,
                        activeConvo.listing.currency
                      )}
                    </p>
                  ) : null}
                </div>
              </div>
              {activeConvo.listing ? (
                <Link
                  href={`/listings/${encodeURIComponent(activeConvo.listing.slug)}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium text-heading hover:bg-muted"
                >
                  Listing
                  <ExternalLink className="size-3" />
                </Link>
              ) : null}
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto bg-background/50 p-4">
              {loadingThread && messages.length === 0 ? (
                <p className="py-10 text-center text-xs text-muted-foreground">
                  Loading messages…
                </p>
              ) : messages.length === 0 ? (
                <p className="py-10 text-center text-xs text-muted-foreground">
                  Start the conversation below about availability, condition, or
                  pickup details.
                </p>
              ) : (
                messages.map((msg) => {
                  const mine = msg.senderId === viewerId
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col",
                        mine ? "items-end" : "items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                          mine
                            ? "rounded-br-sm bg-primary text-primary-foreground"
                            : "rounded-bl-sm border border-border/80 bg-card text-heading shadow-xs"
                        )}
                      >
                        {msg.body}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-muted-foreground">
                        {formatRelativeDate(msg.createdAt)}
                      </span>
                    </div>
                  )
                })
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-end gap-2 border-t border-border/70 bg-card p-3"
            >
              <Textarea
                rows={1}
                maxLength={1000}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    void handleSend(
                      e as unknown as React.FormEvent<HTMLFormElement>
                    )
                  }
                }}
                placeholder="Write a message…"
                disabled={sending}
                className="max-h-24 min-h-10 resize-none rounded-2xl py-2.5 text-sm"
              />
              <Button
                type="submit"
                size="icon"
                disabled={sending || !draft.trim()}
                aria-label="Send message"
                className="size-10 shrink-0 rounded-full"
              >
                {sending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
            Select a conversation to view messages.
          </div>
        )}
      </section>
    </div>
  )
}
