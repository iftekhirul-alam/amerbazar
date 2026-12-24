"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Heart } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { CardGridSkeleton } from "@/components/feedback/loading-state"
import { ProductCard } from "@/components/marketplace/product-card"
import { ButtonLink } from "@/components/ui/button-link"
import { formatRelativeDate, marketplaceApi } from "@/lib/marketplace-api"
import type { WishlistListingRecord } from "@/lib/marketplace-types"

export function WishlistClient() {
  const router = useRouter()
  const [items, setItems] = React.useState<WishlistListingRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let active = true
    marketplaceApi
      .getWishlist()
      .then((list) => {
        if (!active) return
        setError(null)
        setItems(list)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Could not load your wishlist."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function handleRemove(listingId: string) {
    try {
      await marketplaceApi.removeFromWishlist(listingId)
      setItems((prev) => prev.filter((item) => item.id !== listingId))
      toast.success("Removed from wishlist.")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not remove item."
      )
    }
  }

  if (loading) {
    return <CardGridSkeleton count={3} className="lg:grid-cols-3" />
  }

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        {error}
      </p>
    )
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="size-6" aria-hidden="true" />}
        title="Your wishlist is empty"
        description="Tap the heart icon on any active listing to bookmark it here."
        actions={
          <ButtonLink href="/listings" className="rounded-full px-6">
            Browse Listings
          </ButtonLink>
        }
      />
    )
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <ProductCard
          key={item.id}
          item={{
            id: item.id,
            slug: item.slug,
            title: item.title,
            price: item.price,
            currency: item.currency,
            image: item.images[0] ?? "",
            condition: item.condition,
            status: item.status,
            location: item.location,
            postedLabel: formatRelativeDate(item.createdAt),
            seller: { name: "Verified Seller", verified: true },
          }}
          wishlisted
          onToggleWishlist={(id) => void handleRemove(id)}
          onAction={() => router.push(`/listings/${item.slug}`)}
          actionLabel="Details"
        />
      ))}
    </div>
  )
}
