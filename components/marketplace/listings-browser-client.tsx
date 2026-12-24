"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"
import { CardGridSkeleton } from "@/components/feedback/loading-state"
import { Container, Section } from "@/components/layout/container"
import { ProductCard } from "@/components/marketplace/product-card"
import type { ListingCondition } from "@/components/marketplace/status-badges"
import { useWishlist } from "@/components/marketplace/use-wishlist"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import type { PaginationMeta } from "@/lib/api"
import { formatRelativeDate, marketplaceApi } from "@/lib/marketplace-api"
import type {
  CategoryRecord,
  ListingRecord,
  ListingSort,
} from "@/lib/marketplace-types"
import { cn } from "@/lib/utils"

const PAGE_LIMIT = 12

export function ListingsBrowserClient({
  categories,
}: {
  categories: CategoryRecord[]
}) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const qParam = searchParams.get("q") ?? ""
  const categorySlugParam = searchParams.get("category") ?? "all"
  const conditionParam = searchParams.get("condition") ?? "all"
  const locationParam = searchParams.get("location") ?? ""
  const minPriceParam = searchParams.get("minPrice") ?? ""
  const maxPriceParam = searchParams.get("maxPrice") ?? ""
  const featuredParam = searchParams.get("featured") === "true"
  const sortParam = (searchParams.get("sort") as ListingSort | null) ?? "newest"
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? 1) || 1)

  const [queryDraft, setQueryDraft] = React.useState(qParam)
  const [locationDraft, setLocationDraft] = React.useState(locationParam)
  const [minPriceDraft, setMinPriceDraft] = React.useState(minPriceParam)
  const [maxPriceDraft, setMaxPriceDraft] = React.useState(maxPriceParam)
  const [showFilters, setShowFilters] = React.useState(true)

  const [items, setItems] = React.useState<ListingRecord[]>([])
  const [meta, setMeta] = React.useState<PaginationMeta>({
    page: pageParam,
    limit: PAGE_LIMIT,
    total: 0,
    pages: 1,
  })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const activeCategory = React.useMemo(
    () =>
      categorySlugParam === "all"
        ? undefined
        : categories.find((cat) => cat.slug === categorySlugParam),
    [categories, categorySlugParam]
  )

  const pushParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === "all") {
          next.delete(key)
        } else {
          next.set(key, value)
        }
      }
      if (!("page" in updates)) {
        next.delete("page")
      }
      const qs = next.toString()
      router.push(qs ? `/listings?${qs}` : "/listings")
    },
    [router, searchParams]
  )

  React.useEffect(() => {
    let active = true
    marketplaceApi
      .listPublicListings({
        q: qParam || undefined,
        categoryId: activeCategory?.id,
        condition:
          conditionParam !== "all"
            ? (conditionParam as ListingCondition)
            : undefined,
        location: locationParam || undefined,
        minPrice: minPriceParam ? Number(minPriceParam) : undefined,
        maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
        featured: featuredParam ? true : undefined,
        sort: sortParam,
        page: pageParam,
        limit: PAGE_LIMIT,
      })
      .then((result) => {
        if (!active) return
        setError(null)
        setItems(result.items)
        setMeta(result.meta)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Could not load listings."
        )
        setItems([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [
    activeCategory?.id,
    conditionParam,
    featuredParam,
    locationParam,
    maxPriceParam,
    minPriceParam,
    pageParam,
    qParam,
    sortParam,
  ])

  const hasFilters =
    Boolean(qParam) ||
    categorySlugParam !== "all" ||
    conditionParam !== "all" ||
    Boolean(locationParam) ||
    Boolean(minPriceParam) ||
    Boolean(maxPriceParam) ||
    featuredParam

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    pushParams({
      q: queryDraft.trim() || null,
      location: locationDraft.trim() || null,
      minPrice: minPriceDraft.trim() || null,
      maxPrice: maxPriceDraft.trim() || null,
    })
  }

  function resetFilters() {
    setQueryDraft("")
    setLocationDraft("")
    setMinPriceDraft("")
    setMaxPriceDraft("")
    setLoading(true)
    router.push("/listings")
  }

  return (
    <div>
      <Section surface="mesh" className="py-10 md:py-14">
        <Container size="xl">
          <p className="text-overline">Marketplace Catalog</p>
          <h1 className="text-heading mt-1.5 sm:text-4xl">Browse listings</h1>
          <p className="text-body mt-2 max-w-2xl">
            Live search, filtering, sorting, and pagination backed directly by
            AmerBazar-Server.
          </p>

          {/* Category filter pills */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setLoading(true)
                pushParams({ category: null })
              }}
              className={cn(
                "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                categorySlugParam === "all"
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-heading"
              )}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setLoading(true)
                  pushParams({ category: cat.slug })
                }}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  categorySlugParam === cat.slug
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-heading"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="py-8 md:py-12">
        <Container size="xl">
          {/* Toolbar */}
          <form
            onSubmit={handleSearchSubmit}
            className="shadow-surface rounded-2xl border border-border/80 bg-card p-4"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  value={queryDraft}
                  onChange={(event) => setQueryDraft(event.target.value)}
                  placeholder="Search title, description, or city…"
                  aria-label="Filter listings by keyword"
                  className="h-10 rounded-xl pr-9 pl-10"
                />
                {queryDraft ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQueryDraft("")
                      setLoading(true)
                      pushParams({ q: null })
                    }}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="submit" className="h-10 rounded-xl px-5">
                  Search
                </Button>

                <div className="w-44">
                  <Select
                    value={sortParam}
                    onChange={(event) => {
                      setLoading(true)
                      pushParams({ sort: event.target.value })
                    }}
                    aria-label="Sort listings"
                    className="h-10 rounded-xl"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="popular">Most Viewed</option>
                  </Select>
                </div>

                <Button
                  type="button"
                  variant={featuredParam ? "default" : "outline"}
                  aria-pressed={featuredParam}
                  onClick={() => {
                    setLoading(true)
                    pushParams({ featured: featuredParam ? null : "true" })
                  }}
                  className="h-10 rounded-xl"
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                  Featured
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowFilters((prev) => !prev)}
                  className="h-10 rounded-xl"
                >
                  <SlidersHorizontal className="size-4" aria-hidden="true" />
                  Filters
                </Button>

                {hasFilters ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={resetFilters}
                    className="h-10 rounded-xl text-muted-foreground"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Reset
                  </Button>
                ) : null}
              </div>
            </div>

            {showFilters ? (
              <div className="mt-4 grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                  <span>Condition</span>
                  <Select
                    value={conditionParam}
                    onChange={(event) => {
                      setLoading(true)
                      pushParams({ condition: event.target.value })
                    }}
                  >
                    <option value="all">Any condition</option>
                    <option value="new">Brand New</option>
                    <option value="like-new">Like New</option>
                    <option value="refurbished">Refurbished</option>
                    <option value="used">Used</option>
                  </Select>
                </label>

                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                  <span>City / Location</span>
                  <Input
                    placeholder="e.g. Dhaka"
                    value={locationDraft}
                    onChange={(event) => setLocationDraft(event.target.value)}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                  <span>Min price (BDT)</span>
                  <Input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={minPriceDraft}
                    onChange={(event) => setMinPriceDraft(event.target.value)}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                  <span>Max price (BDT)</span>
                  <Input
                    type="number"
                    min={0}
                    placeholder="e.g. 50000"
                    value={maxPriceDraft}
                    onChange={(event) => setMaxPriceDraft(event.target.value)}
                  />
                </label>
              </div>
            ) : null}
          </form>

          {error ? (
            <p
              role="alert"
              className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}

          <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
            <p>
              Showing{" "}
              <span className="font-semibold text-heading">{items.length}</span>{" "}
              of{" "}
              <span className="font-semibold text-heading">{meta.total}</span>{" "}
              {meta.total === 1 ? "listing" : "listings"}
            </p>
            <p className="text-xs">
              Page {meta.page} of {meta.pages}
            </p>
          </div>

          <div className="mt-5">
            {loading ? (
              <CardGridSkeleton count={8} />
            ) : items.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                      featured: item.isFeatured,
                      seller: {
                        name: "Verified Seller",
                        verified: true,
                      },
                    }}
                    wishlisted={isWishlisted(item.id)}
                    onToggleWishlist={toggleWishlist}
                    onAction={() => router.push(`/listings/${item.slug}`)}
                    actionLabel="Details"
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Search className="size-6" aria-hidden="true" />}
                title="No matching listings found"
                description="Try broadening your search, adjusting price limits, or clearing active filters."
                actions={
                  hasFilters ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={resetFilters}
                      className="rounded-full"
                    >
                      Reset all filters
                    </Button>
                  ) : undefined
                }
              />
            )}
          </div>

          {/* Pagination */}
          {meta.pages > 1 ? (
            <nav
              aria-label="Pagination"
              className="mt-10 flex items-center justify-center gap-2"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={meta.page <= 1}
                onClick={() => {
                  setLoading(true)
                  pushParams({ page: String(meta.page - 1) })
                }}
                className="rounded-full"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Previous
              </Button>
              <span className="px-3 text-sm font-medium text-heading tabular-nums">
                {meta.page} / {meta.pages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={meta.page >= meta.pages}
                onClick={() => {
                  setLoading(true)
                  pushParams({ page: String(meta.page + 1) })
                }}
                className="rounded-full"
              >
                Next
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </nav>
          ) : null}
        </Container>
      </Section>
    </div>
  )
}
