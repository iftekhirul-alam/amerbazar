"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/**
 * Reusable marketplace search bar that routes visitors to `/listings?q=...`.
 * Purely UI/navigation — no backend calls performed here.
 */
export function NavbarSearch({
  className,
  placeholder = "Search pre-owned goods…",
  onSubmitted,
}: {
  className?: string
  placeholder?: string
  onSubmitted?: () => void
}) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    const target = trimmed
      ? `/listings?q=${encodeURIComponent(trimmed)}`
      : "/listings"
    router.push(target)
    onSubmitted?.()
  }

  return (
    <form
      role="search"
      aria-label="Search listings"
      onSubmit={handleSubmit}
      className={cn("relative flex items-center", className)}
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
      />
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
        className="h-9 rounded-full border-border/80 bg-muted/50 pr-8 pl-9 text-sm shadow-none focus-visible:bg-background"
      />
      {query ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => setQuery("")}
          aria-label="Clear search"
          className="absolute right-1.5 rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" />
        </Button>
      ) : null}
    </form>
  )
}
