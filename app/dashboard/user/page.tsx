import type { Metadata } from "next"
import { Store } from "lucide-react"

import { BuyerOverviewClient } from "@/components/dashboard/buyer-overview-client"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { ButtonLink } from "@/components/ui/button-link"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Buyer Dashboard" }

export default async function BuyerDashboardPage() {
  const user = await requireUser("/dashboard/user")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title={`Welcome, ${user.name}`}
      description="Track your orders, wishlist, reviews, and seller application status."
      actions={
        user.role === "user" ? (
          <ButtonLink href="/become-a-seller" variant="outline" className="rounded-full">
            <Store className="size-4" />
            Become a Seller
          </ButtonLink>
        ) : undefined
      }
    >
      <BuyerOverviewClient />
    </DashboardShell>
  )
}
