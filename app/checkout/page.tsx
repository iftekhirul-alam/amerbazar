import type { Metadata } from "next"
import { ShoppingBag } from "lucide-react"

import { CheckoutClient } from "@/components/checkout/checkout-client"
import { EmptyState } from "@/components/feedback/empty-state"
import { Container, Section } from "@/components/layout/container"
import { ButtonLink } from "@/components/ui/button-link"
import {
  fetchServerCategories,
  fetchServerListingBySlug,
} from "@/lib/server-marketplace"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Checkout" }

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ listing?: string }>
}) {
  const { listing: slug } = await searchParams
  const targetPath = slug
    ? `/checkout?listing=${encodeURIComponent(slug)}`
    : "/checkout"
  const user = await requireUser(targetPath)

  if (!slug) {
    return (
      <Section className="py-12">
        <Container size="md">
          <EmptyState
            icon={<ShoppingBag className="size-6" />}
            title="No item selected"
            description="Choose a listing from the marketplace to start checkout."
            actions={
              <ButtonLink href="/listings" className="rounded-full">
                Browse Listings
              </ButtonLink>
            }
          />
        </Container>
      </Section>
    )
  }

  const [listing, categories] = await Promise.all([
    fetchServerListingBySlug(slug),
    fetchServerCategories(),
  ])

  if (!listing || listing.status !== "active") {
    return (
      <Section className="py-12">
        <Container size="md">
          <EmptyState
            icon={<ShoppingBag className="size-6" />}
            title="Item unavailable"
            description="This listing is no longer available for purchase or may have already been sold."
            actions={
              <ButtonLink href="/listings" className="rounded-full">
                Browse Listings
              </ButtonLink>
            }
          />
        </Container>
      </Section>
    )
  }

  const category =
    categories.find((c) => c.id === listing.categoryId) ?? null

  return (
    <Section className="py-8 md:py-12">
      <Container size="lg">
        <CheckoutClient listing={listing} category={category} user={user} />
      </Container>
    </Section>
  )
}
