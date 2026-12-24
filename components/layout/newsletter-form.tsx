"use client"

import * as React from "react"
import { ArrowRight, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/**
 * UI-only newsletter signup block for the footer. Validates email format and
 * displays instant feedback without submitting to any backend endpoint.
 */
export function NewsletterForm() {
  const [email, setEmail] = React.useState("")
  const [subscribed, setSubscribed] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = email.trim()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.")
      return
    }

    setError(null)
    setSubscribed(true)
    setEmail("")
    toast.success("Subscribed to AmerBazar updates (preview UI).")
  }

  if (subscribed) {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-secondary/60 px-3.5 py-3 text-xs text-secondary-foreground">
        <CheckCircle2
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        <div>
          <p className="font-semibold">You&apos;re on the list!</p>
          <p className="mt-0.5 opacity-85">
            Weekly curated pre-owned deals will appear here once newsletter
            delivery is enabled.
          </p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (error) setError(null)
          }}
          placeholder="you@example.com"
          aria-label="Email address for newsletter"
          aria-invalid={Boolean(error)}
          className="h-9 flex-1 rounded-full bg-background px-4"
        />
        <Button
          type="submit"
          size="sm"
          className="h-9 shrink-0 rounded-full px-4"
        >
          Subscribe
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          Get fresh community deals &amp; seller tips. UI preview only — no spam.
        </p>
      )}
    </form>
  )
}
