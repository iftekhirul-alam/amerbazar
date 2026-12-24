import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { MessagesClient } from "@/components/dashboard/messages-client"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Messages" }

export default async function MessagesPage() {
  const user = await requireUser("/dashboard/messages")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Messages"
      description="Chat directly with buyers and sellers about item condition, availability, and delivery."
    >
      <MessagesClient viewerId={user.id} />
    </DashboardShell>
  )
}
