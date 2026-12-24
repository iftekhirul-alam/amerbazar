"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  Eye,
  Heart,
  Loader2,
  MapPin,
  MessageSquare,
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
import { useWishlist } from "@/components/marketplace/use-wishlist"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { formatDate } from "@/lib/format"
import { formatMoney, formatRelativeDate } from "@/lib/marketplace-api"
import { messagesApi } from "@/lib/messages-api"
import type {
  CategoryRecord,
  ListingRecord,
  PublicUserRecord,
} from "@/lib/marketplace-types"
import { cn } from "@/lib/utils"

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function ListingDetailClient({
  listing,
  category,
  seller,
  similar,
}: {
  listing: ListingRecord
  category: CategoryRecord | null
  seller: PublicUserRecord | null
  similar: ListingRecord[]
}) {
  const router = useRouter()
  const [selectedImage, setSelectedImage] = React.useState(0)
  const [messaging, setMessaging] = React.useState(false)
  const { isWishlisted, toggleWishlist } = useWishlist()
  const wishlisted = isWishlisted(listing.id)

  async function handleMessageSeller() {
    setMessaging(true)
    try {
      const convo = await messagesApi.startConversation({ listingId: listing.id })
      router.push(`/dashboard/messages?conversation=${encodeURIComponent(convo.id)}`)
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not open chat with seller."
      if (msg.toLowerCase().includes("auth")) {
        router.push(
          `/sign-in?next=${encodeURIComponent(`/listings/${listing.slug}`)}`
        )
        return
      }
      toast.error(msg)
    } finally {
      setMessaging(false)
    }
  }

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
            {category ? (
              <>
                <span aria-hidden="true">/</span>
                <Link
                  href={`/listings?category=${category.slug}`}
                  className="hover:text-primary"
                >
                  {category.name}
                </Link>
              </>
            ) : null}
            <span aria-hidden="true">/</span>
            <span className="truncate text-heading">{listing.title}</span>
          </nav>

          {listing.status !== "active" ? (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-highlight/35 bg-accent/50 px-5 py-3.5 text-sm">
              <div className="flex items-center gap-2.5">
                <ListingStatusBadge status={listing.status} />
                <span className="text-heading">
                  {listing.status === "pending"
                    ? "This listing is awaiting admin approval and is hidden from public buyers."
                    : listing.status === "rejected"
                      ? `Rejected: ${listing.rejectionReason || "Please review and update."}`
                      : "This item has been sold."}
                </span>
              </div>
              <ButtonLink href="/dashboard/listings" variant="outline" size="sm">
                Manage Listing
              </ButtonLink>
            </div>
          ) : null}

          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
            {/* Left: Gallery + description */}
            <div className="space-y-4">
              <div className="shadow-surface relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/80 bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- dynamic backend image URL */}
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
                  {listing.isFeatured ? (
                    <Badge variant="accent">Featured</Badge>
                  ) : null}
                </div>
              </div>

              {listing.images.length > 1 ? (
                <div className="flex flex-wrap gap-3">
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
                      {/* eslint-disable-next-line @next/next/no-img-element -- gallery preview */}
                      <img
                        src={img}
                        alt={`${listing.title} image ${idx + 1}`}
                        className="size-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="shadow-surface space-y-5 rounded-2xl border border-border/80 bg-card p-6">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-heading">
                    Description
                  </h2>
                  <p className="text-body mt-2 whitespace-pre-line">
                    {listing.description}
                  </p>
                </div>

                <dl className="grid gap-3 border-t border-border/70 pt-5 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/70 bg-background px-4 py-3">
                    <dt className="text-xs text-muted-foreground">Condition</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-heading capitalize">
                      {listing.condition.replace("-", " ")}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background px-4 py-3">
                    <dt className="text-xs text-muted-foreground">Location</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-heading">
                      {listing.location}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background px-4 py-3">
                    <dt className="text-xs text-muted-foreground">Posted</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-heading">
                      {formatDate(listing.createdAt)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background px-4 py-3">
                    <dt className="text-xs text-muted-foreground">
                      Listing Rating
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-heading">
                      {listing.ratingCount > 0
                        ? `${listing.ratingAverage.toFixed(1)} (${listing.ratingCount} reviews)`
                        : "No reviews yet"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Right: Purchase & Seller Card */}
            <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
              <div className="shadow-surface rounded-3xl border border-border/80 bg-card p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {category ? (
                    <Badge variant="secondary">{category.name}</Badge>
                  ) : null}
                  <span className="inline-flex items-center gap-1">
                    <Eye className="size-3.5" aria-hidden="true" />
                    {listing.views} views
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                    {listing.location}
                  </span>
                </div>

                <h1 className="mt-3 font-heading text-2xl leading-snug font-bold tracking-tight text-heading sm:text-3xl">
                  {listing.title}
                </h1>

                <p className="mt-4 font-display text-3xl font-extrabold text-primary tabular-nums">
                  {formatMoney(listing.price, listing.currency)}
                </p>

                <div className="mt-6 grid gap-2.5">
                  <Button
                    size="lg"
                    disabled={listing.status !== "active"}
                    className="h-11 rounded-full font-semibold"
                    onClick={() =>
                      router.push(
                        `/checkout?listing=${encodeURIComponent(listing.slug)}`
                      )
                    }
                  >
                    <ShoppingBag className="size-4" aria-hidden="true" />
                    {listing.status === "sold"
                      ? "Sold Out"
                      : "Proceed to Order"}
                  </Button>

                  <Button
                    size="lg"
                    variant="outline"
                    disabled={listing.status !== "active"}
                    className="h-11 rounded-full font-semibold"
                    onClick={() => void toggleWishlist(listing.id)}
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

                  <Button
                    size="lg"
                    variant="secondary"
                    disabled={listing.status !== "active" || messaging}
                    className="h-11 rounded-full font-semibold"
                    onClick={() => void handleMessageSeller()}
                  >
                    {messaging ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <MessageSquare className="size-4" aria-hidden="true" />
                    )}
                    Message Seller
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

              {seller ? (
                <div className="shadow-surface rounded-2xl border border-border/80 bg-card p-5">
                  <div className="flex items-center gap-3.5">
                    <Avatar className="size-12">
                      {seller.profileImage ? (
                        <AvatarImage src={seller.profileImage} alt="" />
                      ) : null}
                      <AvatarFallback className="bg-secondary font-display text-base font-bold text-secondary-foreground">
                        {getInitials(seller.businessName || seller.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-heading">
                        {seller.businessName || seller.name}
                        {seller.sellerStatus === "approved" ||
                        seller.role === "admin" ? (
                          <BadgeCheck className="size-4 text-success" />
                        ) : null}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Member since{" "}
                        {new Date(seller.memberSince).getFullYear()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="inline-flex items-center gap-1 text-sm font-bold text-heading">
                        <Star className="size-3.5 fill-highlight text-highlight" />
                        {seller.ratingCount > 0
                          ? seller.ratingAverage.toFixed(1)
                          : "New"}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {seller.ratingCount} reviews
                      </p>
                    </div>
                  </div>
                  {seller.businessDescription ? (
                    <p className="mt-3 border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground">
                      {seller.businessDescription}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>

          {similar.length > 0 ? (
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
                      currency: item.currency,
                      image: item.images[0] ?? "",
                      condition: item.condition,
                      status: item.status,
                      location: item.location,
                      postedLabel: formatRelativeDate(item.createdAt),
                      seller: { name: "Verified Seller", verified: true },
                    }}
                    wishlisted={isWishlisted(item.id)}
                    onToggleWishlist={toggleWishlist}
                    onAction={() => router.push(`/listings/${item.slug}`)}
                    actionLabel="Details"
                  />
                ))}
              </div>
            </div>
          ) : null}
        </Container>
      </Section>
    </div>
  )
}
