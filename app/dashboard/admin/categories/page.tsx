import type { Metadata } from "next"

import { AdminCategoriesClient } from "@/components/dashboard/admin-categories-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Manage Categories" }

export default async function AdminCategoriesPage() {
  const user = await requireRole(["admin"], "/dashboard/admin/categories")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Categories"
      description="Create, update, activate, or remove marketplace categories."
    >
      <AdminCategoriesClient />
    </DashboardShell>
  )
}
