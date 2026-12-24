import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrdersTableClient } from "@/components/dashboard/orders-table-client"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "My Orders" }

export default async function BuyerOrdersPage() {
  const user = await requireUser("/dashboard/user/orders")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="My orders"
      description="Review your purchase history, payment statuses, and delivery progress."
    >
      <OrdersTableClient mode="buyer" detailBasePath="/dashboard/user/orders" />
    </DashboardShell>
  )
}
