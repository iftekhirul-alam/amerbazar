import type { Metadata } from "next"

import { BuyerReviewsClient } from "@/components/dashboard/buyer-reviews-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "My Reviews" }

export default async function BuyerReviewsPage() {
  const user = await requireUser("/dashboard/user/reviews")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="My reviews"
      description="Rate sellers from delivered orders and track your submitted reviews."
    >
      <BuyerReviewsClient userId={user.id} />
    </DashboardShell>
  )
}
