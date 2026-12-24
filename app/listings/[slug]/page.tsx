import type { Metadata } from "next"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"

import { ListingDetailClient } from "@/components/marketplace/listing-detail-client"
import {
  fetchServerCategories,
  fetchServerListingBySlug,
  fetchServerListings,
  fetchServerPublicUser,
} from "@/lib/server-marketplace"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const listing = await fetchServerListingBySlug(slug)
  return {
    title: listing ? listing.title : "Listing Details",
    description: listing?.description,
  }
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const cookieStore = await cookies()
  const cookieHeader = cookieStore
    .getAll()
    .map((entry) => `${entry.name}=${entry.value}`)
    .join("; ")

  const listing = await fetchServerListingBySlug(slug, cookieHeader)
  if (!listing) {
    notFound()
  }

  const [categories, seller, similarRes] = await Promise.all([
    fetchServerCategories(),
    fetchServerPublicUser(listing.sellerId),
    fetchServerListings({ categoryId: listing.categoryId, limit: 5 }),
  ])

  const category =
    categories.find((entry) => entry.id === listing.categoryId) ?? null
  const similar = similarRes.items
    .filter((entry) => entry.id !== listing.id)
    .slice(0, 4)

  return (
    <ListingDetailClient
      listing={listing}
      category={category}
      seller={seller}
      similar={similar}
    />
  )
}
