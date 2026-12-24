import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrderDetailClient } from "@/components/dashboard/order-detail-client"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Order Details" }

export default async function BuyerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [{ id }, user] = await Promise.all([
    params,
    requireUser("/dashboard/user/orders"),
  ])

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Order details"
      description="View order timeline, shipping details, payment record, and actions."
    >
      <OrderDetailClient
        orderId={id}
        viewerId={user.id}
        viewerRole={user.role}
        backHref={
          user.role === "admin"
            ? "/dashboard/admin/orders"
            : user.role === "seller"
              ? "/dashboard/seller/purchases"
              : "/dashboard/user/orders"
        }
      />
    </DashboardShell>
  )
}
