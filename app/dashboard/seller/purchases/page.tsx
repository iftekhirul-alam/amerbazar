import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrdersTableClient } from "@/components/dashboard/orders-table-client"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "My Purchases" }

export default async function SellerPurchasesPage() {
  const user = await requireRole(["seller", "admin"], "/dashboard/seller/purchases")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="My purchases"
      description="Items you have purchased as a buyer on AmerBazar."
    >
      <OrdersTableClient mode="buyer" detailBasePath="/dashboard/user/orders" />
    </DashboardShell>
  )
}
