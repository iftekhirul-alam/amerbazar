import { SERVER_API_URL } from "@/lib/api-url"
import type { PaginationMeta } from "@/lib/api"
import type {
  CategoryRecord,
  ListingQueryParams,
  ListingRecord,
  PublicUserRecord,
} from "@/lib/marketplace-types"

const DEFAULT_META: PaginationMeta = { page: 1, limit: 12, total: 0, pages: 1 }

/**
 * Server-side read helpers calling `amerbazar-server` directly for SSR pages.
 * Fails gracefully with empty collections if the API is temporarily offline.
 */
export async function fetchServerCategories(): Promise<CategoryRecord[]> {
  try {
    const res = await fetch(`${SERVER_API_URL}/api/categories`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    if (!res.ok) return []
    const payload = (await res.json().catch(() => null)) as {
      data?: CategoryRecord[]
    } | null
    return payload?.data ?? []
  } catch {
    return []
  }
}

export async function fetchServerListings(
  params: ListingQueryParams = {}
): Promise<{ items: ListingRecord[]; meta: PaginationMeta }> {
  try {
    const sp = new URLSearchParams()
    if (params.q) sp.set("q", params.q)
    if (params.categoryId) sp.set("categoryId", params.categoryId)
    if (params.condition) sp.set("condition", params.condition)
    if (params.minPrice !== undefined) sp.set("minPrice", String(params.minPrice))
    if (params.maxPrice !== undefined) sp.set("maxPrice", String(params.maxPrice))
    if (params.location) sp.set("location", params.location)
    if (params.featured !== undefined) sp.set("featured", String(params.featured))
    if (params.sort) sp.set("sort", params.sort)
    if (params.page) sp.set("page", String(params.page))
    if (params.limit) sp.set("limit", String(params.limit))
    const qs = sp.toString()

    const res = await fetch(
      `${SERVER_API_URL}/api/listings${qs ? `?${qs}` : ""}`,
      { cache: "no-store", headers: { Accept: "application/json" } }
    )
    if (!res.ok) return { items: [], meta: DEFAULT_META }
    const payload = (await res.json().catch(() => null)) as {
      data?: ListingRecord[]
      meta?: PaginationMeta
    } | null
    return {
      items: payload?.data ?? [],
      meta: payload?.meta ?? DEFAULT_META,
    }
  } catch {
    return { items: [], meta: DEFAULT_META }
  }
}

export async function fetchServerListingBySlug(
  slug: string,
  cookieHeader?: string
): Promise<ListingRecord | null> {
  try {
    const res = await fetch(
      `${SERVER_API_URL}/api/listings/${encodeURIComponent(slug)}`,
      {
        cache: "no-store",
        headers: {
          Accept: "application/json",
          ...(cookieHeader ? { cookie: cookieHeader } : {}),
        },
      }
    )
    if (!res.ok) return null
    const payload = (await res.json().catch(() => null)) as {
      data?: ListingRecord
    } | null
    return payload?.data ?? null
  } catch {
    return null
  }
}

export async function fetchServerPublicUser(
  id: string
): Promise<PublicUserRecord | null> {
  try {
    const res = await fetch(
      `${SERVER_API_URL}/api/users/${encodeURIComponent(id)}`,
      { cache: "no-store", headers: { Accept: "application/json" } }
    )
    if (!res.ok) return null
    const payload = (await res.json().catch(() => null)) as {
      data?: PublicUserRecord
    } | null
    return payload?.data ?? null
  } catch {
    return null
  }
}
