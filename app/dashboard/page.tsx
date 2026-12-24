import type { Metadata } from "next"
import { Clock, Store } from "lucide-react"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Badge } from "@/components/ui/badge"
import { ButtonLink } from "@/components/ui/button-link"
import { roleLabels, sellerStatusLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const metadata: Metadata = { title: "Dashboard" }

export default async function DashboardPage() {
  const user = await requireUser("/dashboard")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title={`Welcome, ${user.name}`}
      description={`Signed in as ${user.email} (${roleLabels[user.role]}).`}
      actions={
        user.role !== "admin" && user.sellerStatus !== "approved" ? (
          <ButtonLink href="/become-a-seller" variant="outline" className="rounded-full">
            <Store className="size-4" aria-hidden="true" />
            {user.sellerStatus === "pending"
              ? "View Seller Application"
              : "Become a Seller"}
          </ButtonLink>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {user.role === "seller" && user.sellerStatus === "pending" ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-highlight/35 bg-accent/50 p-5">
            <div className="space-y-1">
              <Badge variant="warning">
                <Clock aria-hidden="true" />
                {sellerStatusLabels[user.sellerStatus]}
              </Badge>
              <p className="text-sm font-medium text-heading">
                Your seller account is awaiting admin approval.
              </p>
              <p className="text-xs text-muted-foreground">
                You can browse and buy items now; listing creation unlocks once
                approved.
              </p>
            </div>
            <ButtonLink href="/become-a-seller" size="sm" variant="outline" className="rounded-full">
              Check Status
            </ButtonLink>
          </div>
        ) : null}

        <div className="rounded-xl border border-dashed bg-card/50 p-6 text-sm text-muted-foreground">
          Authenticated session active. Role-specific dashboard modules connect
          in the next phase.
        </div>
      </div>
    </DashboardShell>
  )
}
