import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ListingDetailClient } from "@/components/marketplace/listing-detail-client"
import { MOCK_LISTINGS } from "@/lib/mock-data"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const listing = MOCK_LISTINGS.find((item) => item.slug === slug)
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
  const listing = MOCK_LISTINGS.find((item) => item.slug === slug)

  if (!listing) {
    notFound()
  }

  return <ListingDetailClient listing={listing} />
}
