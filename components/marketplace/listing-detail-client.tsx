"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Eye,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Star,
} from "lucide-react"
import { toast } from "sonner"

import { Container, Section } from "@/components/layout/container"
import { ProductCard } from "@/components/marketplace/product-card"
import {
  ConditionBadge,
  ListingStatusBadge,
} from "@/components/marketplace/status-badges"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import {
  formatBdt,
  MOCK_LISTINGS,
  type MockListing,
} from "@/lib/mock-data"
import { cn } from "@/lib/utils"

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
}

export function ListingDetailClient({ listing }: { listing: MockListing }) {
  const router = useRouter()
  const [selectedImage, setSelectedImage] = React.useState(0)
  const [wishlisted, setWishlisted] = React.useState(false)

  const similar = MOCK_LISTINGS.filter((item) => item.id !== listing.id)
    .sort((a, b) => {
      const am = a.categorySlug === listing.categorySlug ? 1 : 0
      const bm = b.categorySlug === listing.categorySlug ? 1 : 0
      return bm - am
    })
    .slice(0, 4)

  const savings =
    listing.originalPrice && listing.originalPrice > listing.price
      ? listing.originalPrice - listing.price
      : 0

  return (
    <div>
      <Section className="py-8 md:py-12">
        <Container size="xl">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
          >
            <Link
              href="/listings"
              className="inline-flex items-center gap-1 font-medium text-heading transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Browse Listings
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/listings?category=${listing.categorySlug}`}
              className="hover:text-primary"
            >
              {listing.categoryName}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-heading">{listing.title}</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
            {/* Left: Gallery + Details */}
            <div className="space-y-4">
              <div className="shadow-surface relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/80 bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash listing art */}
                <img
                  src={listing.images[selectedImage] ?? listing.images[0]}
                  alt={listing.title}
                  className="size-full object-cover"
                />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <ConditionBadge
                    condition={listing.condition}
                    className="backdrop-blur-md"
                  />
                  <ListingStatusBadge
                    status={listing.status}
                    className="bg-background/90 backdrop-blur-md"
                  />
                </div>
              </div>

              {listing.images.length > 1 ? (
                <div className="flex gap-3">
                  {listing.images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      className={cn(
                        "aspect-[4/3] w-24 overflow-hidden rounded-xl border-2 transition-all",
                        selectedImage === idx
                          ? "border-primary shadow-xs"
                          : "border-transparent opacity-70 hover:opacity-100"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- preview thumb */}
                      <img
                        src={img}
                        alt={`${listing.title} image ${idx + 1}`}
                        className="size-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="shadow-surface space-y-6 rounded-2xl border border-border/80 bg-card p-6">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-heading">
                    Description
                  </h2>
                  <p className="text-body mt-2">{listing.description}</p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Key specifications
                  </h3>
                  <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                    {listing.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="rounded-xl border border-border/70 bg-background px-4 py-3"
                      >
                        <dt className="text-xs text-muted-foreground">
                          {spec.label}
                        </dt>
                        <dd className="mt-0.5 text-sm font-semibold text-heading">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>

            {/* Right: Purchase & Seller Card */}
            <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
              <div className="shadow-surface rounded-3xl border border-border/80 bg-card p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="secondary">{listing.categoryName}</Badge>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="size-3.5" aria-hidden="true" />
                    {listing.views} views
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                    {listing.neighborhood}, {listing.location}
                  </span>
                </div>

                <h1 className="mt-3 font-heading text-2xl leading-snug font-bold tracking-tight text-heading sm:text-3xl">
                  {listing.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-baseline gap-3">
                  <p className="font-display text-3xl font-extrabold text-primary tabular-nums">
                    {formatBdt(listing.price)}
                  </p>
                  {listing.originalPrice &&
                  listing.originalPrice > listing.price ? (
                    <>
                      <span className="text-base text-muted-foreground line-through tabular-nums">
                        {formatBdt(listing.originalPrice)}
                      </span>
                      <Badge variant="success">
                        Save {formatBdt(savings)}
                      </Badge>
                    </>
                  ) : null}
                </div>

                <div className="mt-6 grid gap-2.5">
                  <Button
                    size="lg"
                    className="h-11 rounded-full font-semibold"
                    onClick={() =>
                      toast.info(
                        "Checkout will connect to AmerBazar-Server orders & payments APIs."
                      )
                    }
                  >
                    <ShoppingBag className="size-4" aria-hidden="true" />
                    Buy Now (Preview)
                  </Button>

                  <Button
                    size="lg"
                    variant="outline"
                    className="h-11 rounded-full font-semibold"
                    onClick={() => {
                      const next = !wishlisted
                      setWishlisted(next)
                      toast(
                        next
                          ? "Saved to wishlist (demo)"
                          : "Removed from wishlist (demo)"
                      )
                    }}
                  >
                    <Heart
                      className={cn(
                        "size-4",
                        wishlisted && "fill-primary text-primary"
                      )}
                      aria-hidden="true"
                    />
                    {wishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
                  </Button>
                </div>

                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-primary/15 bg-secondary/50 p-3.5 text-xs text-secondary-foreground">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                  <p className="leading-relaxed">
                    <strong>AmerBazar Safe Trade:</strong> Inspect electronics
                    and accessories before confirming delivery. Meet in a bright,
                    public spot for local pickup.
                  </p>
                </div>
              </div>

              {/* Seller Card */}
              <div className="shadow-surface rounded-2xl border border-border/80 bg-card p-5">
                <div className="flex items-center gap-3.5">
                  <Avatar className="size-12">
                    <AvatarFallback className="bg-secondary font-display text-base font-bold text-secondary-foreground">
                      {getInitials(listing.seller.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-heading">
                      {listing.seller.name}
                      {listing.seller.verified ? (
                        <BadgeCheck className="size-4 text-success" />
                      ) : null}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {listing.seller.location} · Member since{" "}
                      {listing.seller.memberSince}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="inline-flex items-center gap-1 text-sm font-bold text-heading">
                      <Star className="size-3.5 fill-highlight text-highlight" />
                      {listing.seller.rating.toFixed(1)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {listing.seller.reviewsCount} reviews
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-primary" />
                    Replies in {listing.seller.responseTime}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck className="size-3.5 text-success" />
                    {listing.seller.completedSales} sales completed
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Similar listings */}
          <div className="mt-16 border-t border-border/70 pt-12">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-heading text-xl sm:text-2xl">
                Similar listings
              </h2>
              <ButtonLink href="/listings" variant="link" size="sm">
                View all
              </ButtonLink>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((item) => (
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
                    seller: {
                      name: item.seller.name,
                      verified: item.seller.verified,
                    },
                  }}
                  onAction={() => router.push(`/listings/${item.slug}`)}
                  actionLabel="Details"
                />
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </div>
  )
}
