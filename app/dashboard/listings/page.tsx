import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { SellerListingsClient } from "@/components/dashboard/seller-listings-client"
import { roleLabels } from "@/lib/roles"
import { fetchServerCategories } from "@/lib/server-marketplace"
import { requireApprovedSeller } from "@/lib/server-session"

export const dynamic = "force-dynamic"

export const metadata: Metadata = { title: "My Listings" }

export default async function SellerListingsPage() {
  const [user, categories] = await Promise.all([
    requireApprovedSeller("/dashboard/listings"),
    fetchServerCategories(),
  ])

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="My listings"
      description="Create, edit, and manage your pre-owned listings. New listings are reviewed by admins before going live."
    >
      <SellerListingsClient categories={categories} />
    </DashboardShell>
  )
}
