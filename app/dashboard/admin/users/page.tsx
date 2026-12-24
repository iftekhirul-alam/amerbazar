import type { Metadata } from "next"

import { AdminUsersClient } from "@/components/dashboard/admin-users-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Manage Users" }

export default async function AdminUsersPage() {
  const user = await requireRole(["admin"], "/dashboard/admin/users")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Users management"
      description="Inspect accounts, filter by role, and suspend or reinstate users."
    >
      <AdminUsersClient currentAdminId={user.id} />
    </DashboardShell>
  )
}
