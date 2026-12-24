import {
  extractApiError,
  type ApiErrorPayload,
  type PaginationMeta,
} from "@/lib/api"
import { apiFetch } from "@/lib/api-client"
import { API_URL } from "@/lib/api-url"
import type {
  CategoryRecord,
  ListingQueryParams,
  ListingRecord,
  PublicUserRecord,
  WishlistListingRecord,
} from "@/lib/marketplace-types"

function buildQuery(params: ListingQueryParams = {}): string {
  const sp = new URLSearchParams()
  if (params.q?.trim()) sp.set("q", params.q.trim())
  if (params.categoryId) sp.set("categoryId", params.categoryId)
  if (params.condition) sp.set("condition", params.condition)
  if (params.status) sp.set("status", params.status)
  if (params.minPrice !== undefined && Number.isFinite(params.minPrice)) {
    sp.set("minPrice", String(params.minPrice))
  }
  if (params.maxPrice !== undefined && Number.isFinite(params.maxPrice)) {
    sp.set("maxPrice", String(params.maxPrice))
  }
  if (params.location?.trim()) sp.set("location", params.location.trim())
  if (params.featured !== undefined) sp.set("featured", String(params.featured))
  if (params.sort) sp.set("sort", params.sort)
  if (params.page) sp.set("page", String(params.page))
  if (params.limit) sp.set("limit", String(params.limit))
  const str = sp.toString()
  return str ? `?${str}` : ""
}

const DEFAULT_META: PaginationMeta = { page: 1, limit: 12, total: 0, pages: 1 }

async function parseJson<T>(response: Response, fallbackError: string): Promise<T> {
  const payload = (await response.json().catch(() => null)) as
    | T
    | ApiErrorPayload
  if (!response.ok) {
    const parsed = extractApiError(payload as ApiErrorPayload, fallbackError)
    throw new Error(parsed.message)
  }
  return payload as T
}

export const marketplaceApi = {
  // Categories
  async listCategories(): Promise<CategoryRecord[]> {
    const res = await fetch(`${API_URL}/api/categories`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    const payload = await parseJson<{ data?: CategoryRecord[] }>(
      res,
      "Could not load categories."
    )
    return payload.data ?? []
  },

  // Public listings
  async listPublicListings(params: ListingQueryParams = {}) {
    const res = await fetch(`${API_URL}/api/listings${buildQuery(params)}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    const payload = await parseJson<{
      data?: ListingRecord[]
      meta?: PaginationMeta
    }>(res, "Could not load listings.")
    return {
      items: payload.data ?? [],
      meta: payload.meta ?? DEFAULT_META,
    }
  },

  async getListingBySlug(slug: string): Promise<ListingRecord> {
    const res = await apiFetch(
      `/api/listings/${encodeURIComponent(slug)}`,
      { headers: { Accept: "application/json" } }
    )
    const payload = await parseJson<{ data: ListingRecord }>(
      res,
      "Listing not found."
    )
    return payload.data
  },

  async getPublicUser(id: string): Promise<PublicUserRecord | null> {
    const res = await fetch(`${API_URL}/api/users/${encodeURIComponent(id)}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    if (!res.ok) return null
    const payload = (await res.json().catch(() => null)) as {
      data?: PublicUserRecord
    } | null
    return payload?.data ?? null
  },

  // Seller listings
  async listMyListings(params: ListingQueryParams = {}) {
    const res = await apiFetch(`/api/listings/me${buildQuery(params)}`, {
      headers: { Accept: "application/json" },
    })
    const payload = await parseJson<{
      data?: ListingRecord[]
      meta?: PaginationMeta
    }>(res, "Could not load your listings.")
    return {
      items: payload.data ?? [],
      meta: payload.meta ?? DEFAULT_META,
    }
  },

  async createListing(input: {
    title: string
    description: string
    images: string[]
    price: number
    currency?: "BDT" | "USD"
    categoryId: string
    condition: "new" | "like-new" | "used" | "refurbished"
    location: string
  }): Promise<ListingRecord> {
    const res = await apiFetch("/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currency: "BDT", ...input }),
    })
    const payload = await parseJson<{ data: ListingRecord }>(
      res,
      "Could not create listing."
    )
    return payload.data
  },

  async updateListing(
    id: string,
    input: Partial<{
      title: string
      description: string
      images: string[]
      price: number
      currency: "BDT" | "USD"
      categoryId: string
      condition: "new" | "like-new" | "used" | "refurbished"
      location: string
    }>
  ): Promise<ListingRecord> {
    const res = await apiFetch(`/api/listings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
    const payload = await parseJson<{ data: ListingRecord }>(
      res,
      "Could not update listing."
    )
    return payload.data
  },

  async deleteListing(id: string): Promise<void> {
    const res = await apiFetch(`/api/listings/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
    await parseJson(res, "Could not delete listing.")
  },

  // Admin moderation
  async listAdminListings(params: ListingQueryParams = {}) {
    const res = await apiFetch(`/api/listings/admin${buildQuery(params)}`, {
      headers: { Accept: "application/json" },
    })
    const payload = await parseJson<{
      data?: ListingRecord[]
      meta?: PaginationMeta
    }>(res, "Could not load admin listings.")
    return {
      items: payload.data ?? [],
      meta: payload.meta ?? DEFAULT_META,
    }
  },

  async moderateListing(
    id: string,
    status: "active" | "rejected",
    rejectionReason?: string
  ): Promise<ListingRecord> {
    const res = await apiFetch(
      `/api/listings/${encodeURIComponent(id)}/moderate`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          ...(rejectionReason ? { rejectionReason } : {}),
        }),
      }
    )
    const payload = await parseJson<{ data: ListingRecord }>(
      res,
      "Could not moderate listing."
    )
    return payload.data
  },

  async setListingFeatured(
    id: string,
    isFeatured: boolean
  ): Promise<ListingRecord> {
    const res = await apiFetch(
      `/api/listings/${encodeURIComponent(id)}/feature`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured }),
      }
    )
    const payload = await parseJson<{ data: ListingRecord }>(
      res,
      "Could not update featured status."
    )
    return payload.data
  },

  // Wishlist
  async getWishlist(): Promise<WishlistListingRecord[]> {
    const res = await apiFetch("/api/users/me/wishlist", {
      headers: { Accept: "application/json" },
    })
    const payload = await parseJson<{ data?: WishlistListingRecord[] }>(
      res,
      "Could not load wishlist."
    )
    return payload.data ?? []
  },

  async addToWishlist(listingId: string): Promise<string[]> {
    const res = await apiFetch("/api/users/me/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId }),
    })
    const payload = await parseJson<{ data?: { wishlist: string[] } }>(
      res,
      "Could not save listing to wishlist."
    )
    return payload.data?.wishlist ?? []
  },

  async removeFromWishlist(listingId: string): Promise<string[]> {
    const res = await apiFetch(
      `/api/users/me/wishlist/${encodeURIComponent(listingId)}`,
      { method: "DELETE" }
    )
    const payload = await parseJson<{ data?: { wishlist: string[] } }>(
      res,
      "Could not remove listing from wishlist."
    )
    return payload.data?.wishlist ?? []
  },
}

export function formatMoney(amount: number, currency: "BDT" | "USD" = "BDT") {
  if (currency === "BDT") {
    return `৳${Math.round(amount).toLocaleString("en-US")}`
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount)
}

export function formatRelativeDate(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.max(1, Math.floor(diffMs / 60_000))
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}
