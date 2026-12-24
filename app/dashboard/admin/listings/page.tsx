import type { Metadata } from "next"

import { AdminListingsClient } from "@/components/dashboard/admin-listings-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"

export const metadata: Metadata = { title: "Moderate Listings" }

export default async function AdminListingsPage() {
  const user = await requireRole(["admin"], "/dashboard/admin/listings")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Listing moderation"
      description="Approve, reject, feature, or remove seller-submitted listings across AmerBazar."
    >
      <AdminListingsClient />
    </DashboardShell>
  )
}
