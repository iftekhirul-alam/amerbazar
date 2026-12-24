import type { Metadata } from "next"

import { AdminSellersClient } from "@/components/dashboard/admin-sellers-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Seller Applications" }

export default async function AdminSellersPage() {
  const user = await requireRole(["admin"], "/dashboard/admin/sellers")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Seller applications"
      description="Approve or reject seller requests. Approved sellers immediately gain listing access."
    >
      <AdminSellersClient />
    </DashboardShell>
  )
}
