"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { useAuth } from "@/components/auth/use-auth"
import { marketplaceApi } from "@/lib/marketplace-api"

/**
 * Live wishlist state synced with `GET/POST/DELETE /api/users/me/wishlist`.
 * Prompts unauthenticated visitors to sign in before saving items.
 */
export function useWishlist() {
  const router = useRouter()
  const { user } = useAuth()
  const [ids, setIds] = React.useState<string[]>([])
  const [busyId, setBusyId] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!user) return
    let active = true
    marketplaceApi
      .getWishlist()
      .then((items) => {
        if (active) setIds(items.map((item) => item.id))
      })
      .catch(() => {
        // Keep empty list when offline or unauthenticated.
      })
    return () => {
      active = false
    }
  }, [user])

  const effectiveIds = user ? ids : []

  const toggle = React.useCallback(
    async (listingId: string) => {
      if (!user) {
        toast.info("Please login to save items to your wishlist.")
        router.push("/sign-in")
        return
      }
      if (busyId === listingId) return

      const exists = ids.includes(listingId)
      setBusyId(listingId)
      try {
        const nextIds = exists
          ? await marketplaceApi.removeFromWishlist(listingId)
          : await marketplaceApi.addToWishlist(listingId)
        setIds(nextIds)
        toast.success(
          exists ? "Removed from wishlist." : "Saved to your wishlist."
        )
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Could not update wishlist."
        )
      } finally {
        setBusyId(null)
      }
    },
    [busyId, ids, router, user]
  )

  return {
    wishlistIds: effectiveIds,
    isWishlisted: (id: string) => effectiveIds.includes(id),
    toggleWishlist: toggle,
    busyId,
  }
}
