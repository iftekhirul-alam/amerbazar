import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrdersTableClient } from "@/components/dashboard/orders-table-client"
import { roleLabels } from "@/lib/roles"
import { requireRole } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "All Orders" }

export default async function AdminOrdersPage() {
  const user = await requireRole(["admin"], "/dashboard/admin/orders")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Orders oversight"
      description="Monitor every buyer order and delivery status across AmerBazar."
    >
      <OrdersTableClient mode="admin" detailBasePath="/dashboard/user/orders" />
    </DashboardShell>
  )
}
