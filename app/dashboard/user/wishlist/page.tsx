import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { WishlistClient } from "@/components/dashboard/wishlist-client"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Wishlist" }

export default async function BuyerWishlistPage() {
  const user = await requireUser("/dashboard/user/wishlist")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Saved wishlist"
      description="Pre-owned listings you've saved for quick comparison."
    >
      <WishlistClient />
    </DashboardShell>
  )
}
