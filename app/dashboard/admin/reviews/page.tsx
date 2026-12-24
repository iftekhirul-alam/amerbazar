import type { Metadata } from "next"

import { AdminReviewsClient } from "@/components/dashboard/admin-reviews-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Moderate Reviews" }

export default async function AdminReviewsPage() {
  const user = await requireRole(["admin"], "/dashboard/admin/reviews")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Reviews moderation"
      description="Inspect buyer reviews by listing or seller and remove policy-violating entries."
    >
      <AdminReviewsClient />
    </DashboardShell>
  )
}
