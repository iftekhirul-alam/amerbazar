import type { Metadata } from "next"
import { SearchX } from "lucide-react"

import { StatusPageCard } from "@/components/feedback/status-page"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = {
  title: "404 — Page Not Found",
}

export default function NotFound() {
  return (
    <StatusPageCard
      badge="404 · Not found"
      title="Page not found"
      description="The page you're looking for may have moved, been removed, or the address might be mistyped."
      icon={<SearchX className="size-7" aria-hidden="true" />}
    >
      <ButtonLink href="/" size="lg" className="rounded-full px-6">
        Back to Home
      </ButtonLink>
    </StatusPageCard>
  )
}
