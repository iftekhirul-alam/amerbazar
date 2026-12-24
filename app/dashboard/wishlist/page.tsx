import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { WishlistClient } from "@/components/dashboard/wishlist-client"
import { roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"

export const metadata: Metadata = { title: "Wishlist" }

export default async function WishlistPage() {
  const user = await requireUser("/dashboard/wishlist")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Saved wishlist"
      description="Pre-owned items you've saved for quick comparison."
    >
      <WishlistClient />
    </DashboardShell>
  )
}
