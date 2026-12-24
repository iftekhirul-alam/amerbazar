"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { Container, Section } from "@/components/layout/container"
import { ProductCard } from "@/components/marketplace/product-card"
import type { ListingCondition } from "@/components/marketplace/status-badges"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import {
  MOCK_CATEGORIES,
  MOCK_LISTINGS,
  MOCK_LOCATIONS,
} from "@/lib/mock-data"
import { cn } from "@/lib/utils"

type SortKey = "newest" | "price-asc" | "price-desc" | "popular"

export function ListingsBrowserClient() {
  const searchParams = useSearchParams()
  const paramsKey = searchParams.toString()

  return (
    <ListingsBrowserInner
      key={paramsKey}
      initialQuery={searchParams.get("q") ?? ""}
      initialCategory={searchParams.get("category") ?? "all"}
      initialCondition={searchParams.get("condition") ?? "all"}
      initialLocation={searchParams.get("location") ?? "all"}
    />
  )
}

function ListingsBrowserInner({
  initialQuery,
  initialCategory,
  initialCondition,
  initialLocation,
}: {
  initialQuery: string
  initialCategory: string
  initialCondition: string
  initialLocation: string
}) {
  const router = useRouter()
  const [query, setQuery] = React.useState(initialQuery)
  const [category, setCategory] = React.useState(initialCategory)
  const [condition, setCondition] = React.useState(initialCondition)
  const [location, setLocation] = React.useState(initialLocation)
  const [maxPrice, setMaxPrice] = React.useState("")
  const [sort, setSort] = React.useState<SortKey>("newest")
  const [showFilters, setShowFilters] = React.useState(true)
  const [wishlist, setWishlist] = React.useState<string[]>(["lst-1"])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    const cap = maxPrice.trim() ? Number(maxPrice) : null

    const list = MOCK_LISTINGS.filter((item) => {
      if (category !== "all" && item.categorySlug !== category) return false
      if (condition !== "all" && item.condition !== condition) return false
      if (location !== "all" && item.location !== location) return false
      if (cap !== null && Number.isFinite(cap) && item.price > cap) return false
      if (q) {
        const hay =
          `${item.title} ${item.description} ${item.categoryName} ${item.location} ${item.neighborhood}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price
        case "price-desc":
          return b.price - a.price
        case "popular":
          return b.views - a.views
        default:
          return 0
      }
    })
  }, [category, condition, location, maxPrice, query, sort])

  const hasFilters =
    Boolean(query.trim()) ||
    category !== "all" ||
    condition !== "all" ||
    location !== "all" ||
    Boolean(maxPrice.trim())

  function resetFilters() {
    setQuery("")
    setCategory("all")
    setCondition("all")
    setLocation("all")
    setMaxPrice("")
    setSort("newest")
    router.replace("/listings")
  }

  function toggleWishlist(id: string) {
    setWishlist((prev) => {
      const exists = prev.includes(id)
      toast(exists ? "Removed from wishlist (demo)" : "Saved to wishlist (demo)")
      return exists ? prev.filter((entry) => entry !== id) : [...prev, id]
    })
  }

  return (
    <div>
      <Section surface="mesh" className="py-10 md:py-14">
        <Container size="xl">
          <p className="text-overline">Marketplace Catalog</p>
          <h1 className="text-heading mt-1.5 sm:text-4xl">Browse listings</h1>
          <p className="text-body mt-2 max-w-2xl">
            Explore verified pre-owned goods across Bangladesh. Currently
            showing mock preview listings until backend APIs are connected.
          </p>

          {/* Category filter pills */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={cn(
                "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                category === "all"
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-heading"
              )}
            >
              All ({MOCK_LISTINGS.length})
            </button>
            {MOCK_CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  category === cat.slug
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
          <div className="shadow-surface rounded-2xl border border-border/80 bg-card p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search model, category, or city…"
                  aria-label="Filter listings by keyword"
                  className="h-10 rounded-xl pr-9 pl-10"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="w-44">
                  <Select
                    value={sort}
                    onChange={(event) => setSort(event.target.value as SortKey)}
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
              <div className="mt-4 grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-3">
                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                  <span>Condition</span>
                  <Select
                    value={condition}
                    onChange={(event) =>
                      setCondition(
                        event.target.value as ListingCondition | "all"
                      )
                    }
                  >
                    <option value="all">Any condition</option>
                    <option value="new">Brand New</option>
                    <option value="like-new">Like New</option>
                    <option value="refurbished">Refurbished</option>
                    <option value="used">Used</option>
                  </Select>
                </label>

                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                  <span>Location</span>
                  <Select
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                  >
                    <option value="all">All cities</option>
                    {MOCK_LOCATIONS.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </Select>
                </label>

                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                  <span>Max price (BDT)</span>
                  <Input
                    type="number"
                    min={0}
                    placeholder="e.g. 50000"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                  />
                </label>
              </div>
            ) : null}
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-heading">{filtered.length}</span>{" "}
            {filtered.length === 1 ? "listing" : "listings"}
          </p>

          {filtered.length > 0 ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((item) => (
                <ProductCard
                  key={item.id}
                  item={{
                    id: item.id,
                    slug: item.slug,
                    title: item.title,
                    price: item.price,
                    originalPrice: item.originalPrice,
                    currency: item.currency,
                    image: item.images[0],
                    condition: item.condition,
                    status: item.status,
                    location: item.location,
                    postedLabel: item.postedLabel,
                    featured: item.featured,
                    seller: {
                      name: item.seller.name,
                      verified: item.seller.verified,
                    },
                  }}
                  wishlisted={wishlist.includes(item.id)}
                  onToggleWishlist={toggleWishlist}
                  onAction={() => router.push(`/listings/${item.slug}`)}
                  actionLabel="Details"
                />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                icon={<Search className="size-6" aria-hidden="true" />}
                title="No matching listings found"
                description="Try raising your max price, switching cities, or resetting your filters."
                actions={
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetFilters}
                    className="rounded-full"
                  >
                    Reset all filters
                  </Button>
                }
              />
            </div>
          )}
        </Container>
      </Section>
    </div>
  )
}
