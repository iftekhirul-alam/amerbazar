import type { Metadata } from "next"

import { BuyerPaymentsClient } from "@/components/dashboard/buyer-payments-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Payment History" }

export default async function BuyerPaymentsPage() {
  const user = await requireUser("/dashboard/user/payments")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Payment history"
      description="Track your SSLCommerz transactions, verification status, and any processed refunds."
    >
      <BuyerPaymentsClient />
    </DashboardShell>
  )
}
