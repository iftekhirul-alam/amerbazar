"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertCircle,
  MapPin,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"

import { ConditionBadge } from "@/components/marketplace/status-badges"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  sendAssistantMessage,
  type AssistantHistoryMessage,
  type AssistantRecommendation,
} from "@/lib/assistant-api"
import { formatMoney } from "@/lib/marketplace-api"
import { cn } from "@/lib/utils"

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  recommendations?: AssistantRecommendation[]
  followUpSuggestions?: string[]
  isError?: boolean
  retryText?: string
}

const STARTER_PROMPTS = [
  "Phones under ৳30,000 in Dhaka",
  "Like-new laptops available now",
  "Explain product conditions",
  "How do I become a seller?",
]

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I’m the AmerBazar AI Shopping Assistant. Ask me to find approved listings by budget, location, or condition — or ask about buying, selling, Stripe checkout, and marketplace safety.",
  followUpSuggestions: STARTER_PROMPTS,
}

export function AiAssistantWidget() {
  const [open, setOpen] = React.useState(false)
  const [input, setInput] = React.useState("")
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    WELCOME_MESSAGE,
  ])
  const [loading, setLoading] = React.useState(false)
  const seqRef = React.useRef(0)
  const endRef = React.useRef<HTMLDivElement | null>(null)
  const inputRef = React.useRef<HTMLTextAreaElement | null>(null)

  function nextId(prefix: string) {
    seqRef.current += 1
    return `${prefix}-${seqRef.current}`
  }

  React.useEffect(() => {
    if (!open) return
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading, open])

  React.useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [open])

  React.useEffect(() => {
    if (open) {
      inputRef.current?.focus()
    }
  }, [open])

  async function handleSend(textRaw?: string) {
    const text = (textRaw ?? input).trim()
    if (!text || loading) return

    const history: AssistantHistoryMessage[] = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }))

    const userMsg: ChatMessage = {
      id: nextId("u"),
      role: "user",
      content: text,
    }

    setMessages((prev) => [...prev, userMsg])
    if (!textRaw) setInput("")
    setLoading(true)

    try {
      const data = await sendAssistantMessage({ message: text, history })
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("a"),
          role: "assistant",
          content: data.reply,
          recommendations: data.recommendations,
          followUpSuggestions: data.followUpSuggestions,
        },
      ])
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not reach the AI assistant. Please try again."
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("e"),
          role: "assistant",
          content: message,
          isError: true,
          retryText: text,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setMessages([WELCOME_MESSAGE])
    setInput("")
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      {open ? (
        <section
          role="dialog"
          aria-label="AmerBazar AI Shopping Assistant"
          className="shadow-elevated flex h-[min(36rem,calc(100svh-5.5rem))] w-[min(25rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-border/80 bg-card"
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-3 bg-primary px-4 py-3.5 text-primary-foreground">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-full bg-white/15">
                <Sparkles className="size-4.5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="font-heading text-sm font-bold">
                  AmerBazar Assistant
                </p>
                <p className="text-[11px] opacity-85">
                  Powered by Gemini · Live listings
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="rounded-full p-2 transition-colors hover:bg-white/15"
              >
                <Trash2 className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Shopping Assistant"
                className="rounded-full p-2 transition-colors hover:bg-white/15"
              >
                <X className="size-4" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto bg-background/60 p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col gap-2",
                  msg.role === "user" ? "items-end" : "items-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                    msg.role === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : msg.isError
                        ? "rounded-bl-sm border border-destructive/30 bg-destructive/10 text-destructive"
                        : "rounded-bl-sm border border-border/80 bg-card text-heading shadow-xs"
                  )}
                >
                  {msg.isError ? (
                    <div className="space-y-2">
                      <p className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <span>{msg.content}</span>
                      </p>
                      {msg.retryText ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void handleSend(msg.retryText)}
                          className="h-7 rounded-full border-destructive/40 bg-background px-3 text-xs text-heading"
                        >
                          <RotateCcw className="size-3" />
                          Retry
                        </Button>
                      ) : null}
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>

                {/* Clickable approved product recommendations */}
                {msg.recommendations && msg.recommendations.length > 0 ? (
                  <div className="grid w-full gap-2 pt-0.5">
                    {msg.recommendations.map((item) => (
                      <Link
                        key={item.id}
                        href={`/listings/${encodeURIComponent(item.slug)}`}
                        onClick={() => setOpen(false)}
                        className="group flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-2 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- dynamic approved listing image */}
                        <img
                          src={item.image}
                          alt={item.title}
                          className="size-14 shrink-0 rounded-xl bg-muted object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-heading group-hover:text-primary">
                            {item.title}
                          </p>
                          <p className="mt-0.5 font-display text-sm font-bold text-primary tabular-nums">
                            {formatMoney(item.price, item.currency)}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <ConditionBadge
                              condition={item.condition}
                              className="px-1.5 py-0 text-[10px]"
                            />
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground">
                              <MapPin className="size-2.5" aria-hidden="true" />
                              {item.location}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : null}

                {/* Follow-up suggestions */}
                {msg.followUpSuggestions &&
                msg.followUpSuggestions.length > 0 &&
                !loading ? (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {msg.followUpSuggestions.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void handleSend(prompt)}
                        className="rounded-full border border-primary/25 bg-secondary/50 px-2.5 py-1 text-[11px] font-medium text-secondary-foreground transition-colors hover:bg-secondary"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}

            {loading ? (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-border/80 bg-card px-4 py-3 text-xs text-muted-foreground shadow-xs">
                  <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-primary" />
                  <span className="ml-1.5">Checking live listings…</span>
                </div>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void handleSend()
            }}
            className="flex items-end gap-2 border-t border-border/80 bg-card p-3"
          >
            <Textarea
              ref={inputRef}
              rows={1}
              maxLength={1000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  void handleSend()
                }
              }}
              placeholder="Ask about budget, city, condition, or FAQs…"
              disabled={loading}
              className="max-h-24 min-h-10 resize-none rounded-2xl py-2.5 text-sm"
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="size-10 shrink-0 rounded-full"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </section>
      ) : (
        <Button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Shopping Assistant"
          className="shadow-elevated h-12 rounded-full px-5 font-semibold"
        >
          <Sparkles className="size-4" aria-hidden="true" />
          <span>AI Assistant</span>
        </Button>
      )}
    </div>
  )
}
