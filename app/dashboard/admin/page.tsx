import type { Metadata } from "next"

import { AdminOverviewClient } from "@/components/dashboard/admin-overview-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Admin Dashboard" }

export default async function AdminDashboardPage() {
  const user = await requireRole(["admin"], "/dashboard/admin")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Platform overview"
      description="Monitor marketplace growth, pending approvals, orders, and GMV analytics."
    >
      <AdminOverviewClient />
    </DashboardShell>
  )
}
