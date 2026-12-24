"use client"

import Link from "next/link"
import { BadgeCheck, Heart, MapPin, ShoppingBag, Sparkles } from "lucide-react"

import {
  ConditionBadge,
  ListingStatusBadge,
  type ListingCondition,
  type ListingStatus,
} from "@/components/marketplace/status-badges"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export type ProductCardItem = {
  id: string
  slug: string
  title: string
  price: number
  originalPrice?: number
  currency?: "BDT" | "USD"
  image: string
  condition: ListingCondition
  status?: ListingStatus
  location: string
  postedLabel?: string
  featured?: boolean
  seller: {
    name: string
    avatar?: string | null
    verified?: boolean
  }
}

function formatAmount(amount: number, currency: "BDT" | "USD" = "BDT") {
  if (currency === "BDT") {
    return `৳${Math.round(amount).toLocaleString("en-US")}`
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount)
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function ProductCard({
  item,
  href,
  wishlisted = false,
  onToggleWishlist,
  onAction,
  actionLabel = "View",
  className,
}: {
  item: ProductCardItem
  href?: string
  wishlisted?: boolean
  onToggleWishlist?: (id: string) => void
  onAction?: (item: ProductCardItem) => void
  actionLabel?: string
  className?: string
}) {
  const linkHref = href ?? `/listings/${item.slug}`
  const isSold = item.status === "sold"
  const currency = item.currency ?? "BDT"
  const savingsPct =
    item.originalPrice && item.originalPrice > item.price
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : null

  return (
    <article
      data-slot="product-card"
      className={cn(
        "group card-interactive shadow-surface flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card",
        isSold && "opacity-75",
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Link
          href={linkHref}
          aria-label={item.title}
          className="block size-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- supports ImgBB and external user URLs */}
          <img
            src={item.image}
            alt={item.title}
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Top-left badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {item.featured ? (
            <Badge variant="accent" className="shadow-xs">
              <Sparkles aria-hidden="true" />
              Featured
            </Badge>
          ) : null}
          <ConditionBadge
            condition={item.condition}
            className="backdrop-blur-md"
          />
          {savingsPct && savingsPct >= 10 && !isSold ? (
            <Badge variant="default" className="shadow-xs">
              -{savingsPct}%
            </Badge>
          ) : null}
        </div>

        {/* Wishlist toggle */}
        {onToggleWishlist ? (
          <button
            type="button"
            onClick={() => onToggleWishlist(item.id)}
            aria-label={
              wishlisted
                ? `Remove ${item.title} from wishlist`
                : `Save ${item.title} to wishlist`
            }
            aria-pressed={wishlisted}
            className={cn(
              "absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-full border bg-background/90 backdrop-blur-md transition-all hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
              wishlisted
                ? "border-primary/40 text-primary"
                : "border-border/80 text-muted-foreground hover:text-primary"
            )}
          >
            <Heart className={cn("size-4", wishlisted && "fill-current")} />
          </button>
        ) : null}

        {/* Status badge when non-active */}
        {item.status && item.status !== "active" ? (
          <div className="pointer-events-none absolute bottom-3 left-3">
            <ListingStatusBadge
              status={item.status}
              className="bg-background/95 shadow-xs backdrop-blur-md"
            />
          </div>
        ) : null}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-display text-lg font-bold tracking-tight text-heading tabular-nums">
            {formatAmount(item.price, currency)}
          </p>
          {item.originalPrice && item.originalPrice > item.price ? (
            <span className="text-xs text-muted-foreground line-through tabular-nums">
              {formatAmount(item.originalPrice, currency)}
            </span>
          ) : null}
        </div>

        <Link
          href={linkHref}
          className="mt-1.5 line-clamp-2 text-sm leading-snug font-semibold text-heading transition-colors hover:text-primary"
        >
          {item.title}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin
            className="size-3.5 shrink-0 text-primary/80"
            aria-hidden="true"
          />
          <span className="truncate">{item.location}</span>
          {item.postedLabel ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="shrink-0">{item.postedLabel}</span>
            </>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-3.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <Avatar size="sm" className="size-6">
              {item.seller.avatar ? (
                <AvatarImage src={item.seller.avatar} alt="" />
              ) : null}
              <AvatarFallback className="bg-secondary text-[10px] font-semibold text-secondary-foreground">
                {getInitials(item.seller.name)}
              </AvatarFallback>
            </Avatar>
            <span className="truncate font-medium text-foreground">
              {item.seller.name.split(" ")[0]}
            </span>
            {item.seller.verified ? (
              <BadgeCheck
                className="size-3.5 shrink-0 text-success"
                aria-label="Verified seller"
              />
            ) : null}
          </span>

          {onAction ? (
            <Button
              type="button"
              size="xs"
              variant={isSold ? "secondary" : "default"}
              disabled={isSold}
              onClick={() => onAction(item)}
              className="rounded-full px-3"
            >
              <ShoppingBag className="size-3" aria-hidden="true" />
              {isSold ? "Sold" : actionLabel}
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex items-center justify-between border-t border-border/60 pt-3.5">
          <div className="flex items-center gap-2">
            <Skeleton className="size-6 rounded-full" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
    </div>
  )
}
