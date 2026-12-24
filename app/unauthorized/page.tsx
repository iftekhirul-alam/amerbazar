import type { Metadata } from "next"
import { ShieldAlert } from "lucide-react"

import { StatusPageCard } from "@/components/feedback/status-page"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = {
  title: "403 — Unauthorized",
  description: "You do not have permission to access this AmerBazar page.",
}

export default function UnauthorizedPage() {
  return (
    <StatusPageCard
      badge="403 · Unauthorized"
      title="Access restricted"
      description="You don't have permission to view this page. Sign in with an authorized account or return to the marketplace."
      icon={<ShieldAlert className="size-7" aria-hidden="true" />}
    >
      <ButtonLink href="/sign-in" size="lg" className="rounded-full px-6">
        Login
      </ButtonLink>
      <ButtonLink
        href="/"
        size="lg"
        variant="outline"
        className="rounded-full px-6"
      >
        Back to Home
      </ButtonLink>
    </StatusPageCard>
  )
}
