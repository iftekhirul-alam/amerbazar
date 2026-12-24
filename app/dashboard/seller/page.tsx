import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { SellerOverviewClient } from "@/components/dashboard/seller-overview-client"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Seller Dashboard" }

export default async function SellerDashboardPage() {
  const user = await requireRole(["seller", "admin"], "/dashboard/seller")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title={`Seller Hub — ${user.businessName || user.name}`}
      description="Monitor listings, views, sales revenue, and buyer feedback."
    >
      <SellerOverviewClient user={user} />
    </DashboardShell>
  )
}
