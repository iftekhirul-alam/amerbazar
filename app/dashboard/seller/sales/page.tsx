import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrdersTableClient } from "@/components/dashboard/orders-table-client"
import { roleLabels } from "@/lib/roles"
import { requireApprovedSeller } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Sales Orders" }

export default async function SellerSalesPage() {
  const user = await requireApprovedSeller("/dashboard/seller/sales")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Sales orders"
      description="Fulfill incoming buyer orders and mark confirmed orders as shipped."
    >
      <OrdersTableClient mode="sales" detailBasePath="/dashboard/user/orders" />
    </DashboardShell>
  )
}
