"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Leaf,
  Lock,
  MessageSquareHeart,
  PackageOpen,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Tag,
  TrendingUp,
} from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"
import { Container, Section, SectionHeading } from "@/components/layout/container"
import { ProductCard } from "@/components/marketplace/product-card"
import { useWishlist } from "@/components/marketplace/use-wishlist"
import { FadeIn, Reveal } from "@/components/motion/reveal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import { formatRelativeDate } from "@/lib/marketplace-api"
import type { CategoryRecord, ListingRecord } from "@/lib/marketplace-types"

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Search,
    title: "Browse verified listings",
    description:
      "Search pre-owned laptops, phones, cameras, furniture, and fashion filtered by condition, price in BDT, and city.",
  },
  {
    step: "02",
    icon: ShieldCheck,
    title: "Connect & check safely",
    description:
      "Inspect honest condition notes, seller ratings, and approval badges before confirming your order or local handoff.",
  },
  {
    step: "03",
    icon: CheckCircle2,
    title: "Buy, sell, and review",
    description:
      "Complete your purchase with confidence, confirm delivery, and leave transparent feedback for the community.",
  },
]

const WHY_CHOOSE = [
  {
    icon: BadgeCheck,
    title: "Approved sellers only",
    description:
      "Every seller application is reviewed by our admin team before their listings appear on the marketplace.",
  },
  {
    icon: Lock,
    title: "Safer transactions",
    description:
      "Listings are moderated prior to going live, reducing spam and protecting buyers from misleading posts.",
  },
  {
    icon: Tag,
    title: "Real BDT savings",
    description:
      "Save up to 45% compared to retail prices on quality pre-owned tech, cameras, furniture, and everyday essentials.",
  },
  {
    icon: Leaf,
    title: "Sustainable community",
    description:
      "Every second-hand purchase keeps usable products in circulation and reduces electronic and household waste.",
  },
]

const COMMUNITY_TESTIMONIALS = [
  {
    id: "t-1",
    name: "Arifur Rahman",
    role: "Verified Buyer",
    location: "Dhanmondi, Dhaka",
    rating: 5,
    quote:
      "Picked up a near-mint laptop far below retail. Every detail matched the photos and seller moderation gave me real peace of mind.",
  },
  {
    id: "t-2",
    name: "Nadia Karim",
    role: "Approved Seller",
    location: "Banani, Dhaka",
    rating: 5,
    quote:
      "Listing my old mirrorless kit took under two minutes. The review system and clear buyer communication helped me sell quickly.",
  },
  {
    id: "t-3",
    name: "Tanvir Hossain",
    role: "Community Member",
    location: "GEC, Chattogram",
    rating: 5,
    quote:
      "Clean design, zero spammy ads, and honest pricing. AmerBazar feels like the trustworthy local marketplace Bangladesh needs.",
  },
]

const STATS = [
  { value: "100%", label: "Moderated listings" },
  { value: "3 Roles", label: "Buyer, Seller & Admin" },
  { value: "BDT", label: "Transparent local pricing" },
  { value: "24/7", label: "Verified session security" },
]

export function HomePageClient({
  featuredListings,
  categories,
}: {
  featuredListings: ListingRecord[]
  categories: CategoryRecord[]
}) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = React.useState("")
  const { isWishlisted, toggleWishlist } = useWishlist()

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = searchQuery.trim()
    router.push(
      trimmed ? `/listings?q=${encodeURIComponent(trimmed)}` : "/listings"
    )
  }

  return (
    <div className="overflow-x-clip">
      {/* 1. Hero */}
      <Section surface="mesh" className="py-14 md:py-20 lg:py-24">
        <Container size="xl">
          <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
            <FadeIn>
              <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                <Sparkles aria-hidden="true" />
                AmerBazar · আমার বাজার
              </Badge>

              <h1 className="text-display mt-5">
                Buy &amp; sell pre-owned goods with{" "}
                <span className="text-primary">neighbors you trust</span>.
              </h1>

              <p className="text-body mt-4 max-w-xl text-base sm:text-lg">
                Discover admin-reviewed laptops, smartphones, cameras,
                furniture, and fashion across Bangladesh — powered by live
                AmerBazar listings.
              </p>

              <form
                onSubmit={handleSearch}
                role="search"
                aria-label="Search marketplace"
                className="shadow-elevated mt-7 flex max-w-xl flex-col gap-2 rounded-2xl border border-border/80 bg-card p-2 sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search MacBook, iPhone, camera, chair…"
                    aria-label="Search pre-owned goods"
                    className="h-11 border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="h-11 rounded-xl px-6 font-semibold"
                >
                  Browse Deals
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </form>

              {categories.length > 0 ? (
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-medium text-heading">Popular:</span>
                  {categories.slice(0, 4).map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/listings?category=${cat.slug}`}
                      className="rounded-full border border-border bg-card px-3 py-1 font-medium transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              ) : null}
            </FadeIn>

            <FadeIn delay={120} className="relative">
              <div className="shadow-elevated overflow-hidden rounded-3xl border border-border/80 bg-card p-2">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash showcase image */}
                  <img
                    src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80"
                    alt="Community marketplace shopping experience on AmerBazar"
                    className="size-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
                  />
                  <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3">
                    <div className="rounded-xl bg-background/95 px-3.5 py-2.5 shadow-md backdrop-blur-md">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
                        <BadgeCheck className="size-3.5" aria-hidden="true" />
                        Moderated listings
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Reviewed before going live
                      </p>
                    </div>
                    <Badge
                      variant="accent"
                      className="hidden px-3 py-1.5 text-xs shadow-md sm:inline-flex"
                    >
                      <TrendingUp aria-hidden="true" />
                      Save up to 45%
                    </Badge>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>

          {/* Stats strip */}
          <div className="mt-12 grid grid-cols-2 gap-6 rounded-2xl border border-border/70 bg-card/85 p-6 backdrop-blur-sm md:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center md:text-left">
                <p className="font-display text-2xl font-extrabold tracking-tight text-heading tabular-nums sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 2. Featured Listings */}
      <Section>
        <Container size="xl">
          <Reveal>
            <SectionHeading
              overline="Featured Listings"
              title="Top verified picks right now"
              description="Live pre-owned listings approved by AmerBazar moderators."
              actions={
                <ButtonLink
                  href="/listings"
                  variant="outline"
                  size="sm"
                  className="rounded-full px-4"
                >
                  View all listings
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </ButtonLink>
              }
            />
          </Reveal>

          <div className="mt-8">
            {featuredListings.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featuredListings.map((item, idx) => (
                  <Reveal key={item.id} delay={idx * 55}>
                    <ProductCard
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
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<PackageOpen className="size-6" aria-hidden="true" />}
                title="No approved listings published yet"
                description="Once sellers submit items and an admin approves them, live listings will appear right here."
                actions={
                  <ButtonLink href="/become-a-seller" className="rounded-full px-6">
                    Become a Seller
                  </ButtonLink>
                }
              />
            )}
          </div>
        </Container>
      </Section>

      {/* 3. Popular Categories */}
      <Section surface="secondary">
        <Container size="xl">
          <Reveal>
            <SectionHeading
              overline="Popular Categories"
              title="Browse by what you need"
              description="Categories loaded live from AmerBazar-Server."
              actions={
                <ButtonLink
                  href="/categories"
                  variant="outline"
                  size="sm"
                  className="rounded-full bg-card px-4"
                >
                  All categories
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </ButtonLink>
              }
            />
          </Reveal>

          <div className="mt-8">
            {categories.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {categories.slice(0, 8).map((category, idx) => (
                  <Reveal key={category.id} delay={(idx % 4) * 50}>
                    <Link
                      href={`/listings?category=${category.slug}`}
                      className="group card-interactive shadow-surface block overflow-hidden rounded-2xl border border-border/80 bg-card"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-muted">
                        {category.image ? (
                          // eslint-disable-next-line @next/next/no-img-element -- dynamic backend image URL
                          <img
                            src={category.image}
                            alt={category.name}
                            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center bg-secondary/60 text-primary">
                            <Tag className="size-7" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 p-4">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-heading transition-colors group-hover:text-primary">
                            {category.name}
                          </h3>
                          {category.description ? (
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {category.description}
                            </p>
                          ) : null}
                        </div>
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        />
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                compact
                icon={<Tag className="size-5" aria-hidden="true" />}
                title="No categories created yet"
                description="Administrators can create active categories via the backend API to organize listings."
              />
            )}
          </div>
        </Container>
      </Section>

      {/* 4. How It Works */}
      <Section>
        <Container size="xl">
          <Reveal>
            <SectionHeading
              align="center"
              overline="How It Works"
              title="Simple, transparent local trading"
              description="From discovering your next laptop to earning cash from unused gear in three straightforward steps."
            />
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, idx) => (
              <Reveal key={step.step} delay={idx * 75}>
                <div className="shadow-surface flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                      <step.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm font-bold text-muted-foreground/70">
                      {step.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-heading text-lg font-semibold text-heading">
                    {step.title}
                  </h3>
                  <p className="text-body mt-2 text-sm">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* 5. Why Choose AmerBazar */}
      <Section surface="surface">
        <Container size="xl">
          <Reveal>
            <SectionHeading
              overline="Why Choose AmerBazar"
              title="Designed for trust before speed"
              description="Every feature is built to make pre-owned buying and selling feel calm, safe, and fair."
            />
          </Reveal>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE.map((feature, idx) => (
              <Reveal key={feature.title} delay={idx * 60}>
                <div className="flex h-full flex-col rounded-2xl border border-border/70 bg-background p-5">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <feature.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-heading text-base font-semibold text-heading">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* 6. Testimonials */}
      <Section>
        <Container size="xl">
          <Reveal>
            <SectionHeading
              align="center"
              overline="Community Stories"
              title="Trusted by buyers and sellers"
              description="Feedback from people rehoming electronics, cameras, and home essentials."
            />
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {COMMUNITY_TESTIMONIALS.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 70}>
                <figure className="shadow-surface flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-highlight">
                      {Array.from({ length: item.rating }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className="size-4 fill-current"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <MessageSquareHeart
                      className="size-4 text-primary/60"
                      aria-hidden="true"
                    />
                  </div>
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-body">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 border-t border-border/70 pt-4">
                    <p className="text-sm font-semibold text-heading">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.role} · {item.location}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* 7. Selling CTA */}
      <Section className="pt-4 pb-16 md:pb-24">
        <Container size="xl">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-primary/20 bg-primary p-8 text-primary-foreground shadow-lg sm:p-12">
              <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
                <div>
                  <Badge variant="accent" className="mb-4">
                    <Store aria-hidden="true" />
                    Become a Verified Seller
                  </Badge>
                  <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                    Have quality gear sitting unused? Turn it into cash today.
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
                    Apply for a seller account in minutes. Once approved, reach
                    buyers looking for fair-priced pre-owned essentials.
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <ButtonLink
                      href="/become-a-seller"
                      size="lg"
                      variant="accent"
                      className="rounded-full px-7 font-semibold"
                    >
                      Become a Seller
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </ButtonLink>
                    <ButtonLink
                      href="/listings"
                      size="lg"
                      variant="outline"
                      className="rounded-full border-primary-foreground/30 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                    >
                      Explore Marketplace
                    </ButtonLink>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 p-4 backdrop-blur-sm">
                    <p className="font-display text-2xl font-bold">0%</p>
                    <p className="mt-1 text-primary-foreground/80">
                      Fee to post your first listings
                    </p>
                  </div>
                  <div className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 p-4 backdrop-blur-sm">
                    <p className="font-display text-2xl font-bold">24h</p>
                    <p className="mt-1 text-primary-foreground/80">
                      Typical seller review time
                    </p>
                  </div>
                  <div className="col-span-2 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 p-4 backdrop-blur-sm">
                    <p className="font-semibold">
                      Seller badge + analytics included
                    </p>
                    <p className="mt-1 text-primary-foreground/80">
                      Manage listings, orders, and buyer ratings from your
                      dashboard.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </div>
  )
}
