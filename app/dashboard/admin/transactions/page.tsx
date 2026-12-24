import type { Metadata } from "next"

import { AdminTransactionsClient } from "@/components/dashboard/admin-transactions-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Transactions" }

export default async function AdminTransactionsPage() {
  const user = await requireRole(["admin"], "/dashboard/admin/transactions")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Transactions"
      description="Review payment records and reconcile verification or refund statuses."
    >
      <AdminTransactionsClient />
    </DashboardShell>
  )
}
