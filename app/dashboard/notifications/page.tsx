import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { NotificationsClient } from "@/components/dashboard/notifications-client"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Notifications" }

export default async function NotificationsPage() {
  const user = await requireUser("/dashboard/notifications")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Notifications"
      description="Stay up to date with orders, payments, seller approvals, listing reviews, and buyer–seller messages."
    >
      <NotificationsClient />
    </DashboardShell>
  )
}
