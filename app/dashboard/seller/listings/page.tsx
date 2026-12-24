import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { SellerListingsClient } from "@/components/dashboard/seller-listings-client"
import { roleLabels } from "@/lib/roles"
import { fetchServerCategories } from "@/lib/server-marketplace"
import { requireApprovedSeller } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Seller Listings" }

export default async function SellerListingsRoutePage() {
  const [user, categories] = await Promise.all([
    requireApprovedSeller("/dashboard/seller/listings"),
    fetchServerCategories(),
  ])

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="My listings"
      description="Create, edit, and delete your pre-owned listings. New listings enter admin review before going live."
    >
      <SellerListingsClient categories={categories} />
    </DashboardShell>
  )
}
