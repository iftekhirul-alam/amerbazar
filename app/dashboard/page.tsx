import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const metadata: Metadata = { title: "Dashboard" }

export default async function DashboardPage() {
  const user = await requireUser("/dashboard")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title={`Welcome, ${user.name}`}
      description="Starter dashboard shell ready for AmerBazar features."
    >
      <div className="rounded-xl border border-dashed bg-card/50 p-6 text-sm text-muted-foreground">
        Clean starter workspace. Add role-specific modules here step by step.
      </div>
    </DashboardShell>
  )
}
