"use client"

import * as React from "react"
import { Check, Info, Search, ShoppingBag, Sparkles, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import {
  CardGridSkeleton,
  PageLoadingState,
  Spinner,
  TableSkeleton,
} from "@/components/feedback/loading-state"
import { Container, Section, SectionHeading } from "@/components/layout/container"
import {
  ProductCard,
  type ProductCardItem,
} from "@/components/marketplace/product-card"
import {
  ConditionBadge,
  ListingStatusBadge,
} from "@/components/marketplace/status-badges"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const COLOR_SWATCHES = [
  { name: "Primary", hex: "#065F46", className: "bg-primary text-primary-foreground", role: "Buttons, active nav, focus rings" },
  { name: "Secondary", hex: "#D1FAE5", className: "bg-secondary text-secondary-foreground border border-primary/15", role: "Soft badges, tints, highlights" },
  { name: "Accent", hex: "#D97706", className: "bg-highlight text-highlight-foreground", role: "Featured labels, key CTAs" },
  { name: "Background", hex: "#F9FAFB", className: "bg-background text-foreground border border-border", role: "Page canvas" },
  { name: "Surface", hex: "#FFFFFF", className: "bg-card text-card-foreground border border-border", role: "Cards, dialogs, tables" },
  { name: "Heading", hex: "#111827", className: "bg-heading text-white dark:text-background", role: "Titles & strong emphasis" },
  { name: "Body", hex: "#4B5563", className: "bg-body text-white dark:text-background", role: "Descriptions & body copy" },
]

const SAMPLE_PRODUCTS: ProductCardItem[] = [
  {
    id: "sample-1",
    slug: "macbook-air-m2-16gb",
    title: "MacBook Air 13\" M2 (16GB / 512GB) — Silver, 96% Battery",
    price: 92000,
    originalPrice: 138000,
    currency: "BDT",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
    condition: "like-new",
    status: "active",
    location: "Dhanmondi, Dhaka",
    postedLabel: "2h ago",
    featured: true,
    seller: { name: "Farhan Rahman", verified: true },
  },
  {
    id: "sample-2",
    slug: "fujifilm-xt30-ii-35mm",
    title: "Fujifilm X-T30 II Mirrorless Camera + 35mm f/2 Lens",
    price: 78500,
    originalPrice: 120000,
    currency: "BDT",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
    condition: "refurbished",
    status: "active",
    location: "Banani, Dhaka",
    postedLabel: "1d ago",
    seller: { name: "Nadia Karim", verified: true },
  },
  {
    id: "sample-3",
    slug: "wireless-noise-canceling-headphones",
    title: "Sony WH-1000XM5 Wireless Noise-Canceling Headphones",
    price: 24500,
    originalPrice: 42000,
    currency: "BDT",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    condition: "used",
    status: "pending",
    location: "GEC, Chattogram",
    postedLabel: "3d ago",
    seller: { name: "Tanvir Ahmed", verified: false },
  },
  {
    id: "sample-4",
    slug: "walnut-accent-chair",
    title: "Mid-Century Solid Walnut Accent Chair — Oatmeal Linen",
    price: 18500,
    currency: "BDT",
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80",
    condition: "new",
    status: "sold",
    location: "Uttara, Dhaka",
    postedLabel: "5d ago",
    seller: { name: "Maya Chowdhury", verified: true },
  },
]

export function DesignSystemShowcase() {
  const [wishlist, setWishlist] = React.useState<string[]>(["sample-1"])
  const [agree, setAgree] = React.useState(true)
  const [showSkeletons, setShowSkeletons] = React.useState(false)

  function toggleWish(id: string) {
    setWishlist((prev) => {
      const exists = prev.includes(id)
      toast(exists ? "Removed from wishlist" : "Saved to wishlist")
      return exists ? prev.filter((item) => item !== id) : [...prev, id]
    })
  }

  return (
    <div>
      {/* Hero header */}
      <Section surface="mesh" className="py-14 md:py-20">
        <Container>
          <Badge variant="secondary" className="mb-4">
            <Sparkles aria-hidden="true" />
            AmerBazar · আমার বাজার
          </Badge>
          <h1 className="text-display max-w-3xl">Design System</h1>
          <p className="text-body mt-4 max-w-2xl text-base">
            Reusable emerald &amp; amber visual language built on Tailwind CSS v4
            and shadcn/ui (<code className="font-mono text-sm">@base-ui/react</code>
            ) for consistent, accessible marketplace experiences across public
            pages and buyer, seller, and admin dashboards.
          </p>
        </Container>
      </Section>

      {/* 1. Colors */}
      <Section>
        <Container>
          <SectionHeading
            overline="01 · Color Tokens"
            title="AmerBazar brand palette"
            description="Semantic CSS variables defined in app/globals.css with automatic dark-mode contrast parity."
          />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
            {COLOR_SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className="shadow-surface overflow-hidden rounded-2xl border border-border/80 bg-card"
              >
                <div
                  className={`flex h-24 items-end p-3 font-mono text-xs font-semibold ${swatch.className}`}
                >
                  {swatch.hex}
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-heading">
                    {swatch.name}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                    {swatch.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 2. Typography */}
      <Section surface="surface">
        <Container>
          <SectionHeading
            overline="02 · Typography"
            title="Clear editorial hierarchy"
            description="Plus Jakarta Sans for headings, Inter for readable UI body copy, and Geist Mono for prices, order codes, and tabular data."
          />
          <div className="mt-8 divide-y divide-border/70 rounded-2xl border border-border/80 bg-background">
            <div className="p-6">
              <p className="text-overline mb-2">Overline · 12px Uppercase</p>
              <p className="text-display">Pre-owned goods, trusted neighbors.</p>
            </div>
            <div className="p-6">
              <p className="text-heading">Heading — Discover curated finds</p>
              <p className="text-subheading mt-2">
                Subheading — Verified sellers across Bangladesh
              </p>
              <p className="text-body mt-2 max-w-2xl">
                Body — Every listing is reviewed before going live, backed by
                transparent ratings, seller verification, and server-verified
                checkout.
              </p>
              <p className="mt-3 font-mono text-sm font-semibold text-primary tabular-nums">
                Mono / Tabular: ৳92,000 · AB-2026-000123
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. Buttons & Badges */}
      <Section>
        <Container>
          <div className="grid gap-8 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <p className="text-overline">03 · Buttons</p>
                <CardTitle>Variants &amp; sizes</CardTitle>
                <CardDescription>
                  Built on Base UI Button with accessible focus rings and tactile
                  hover feedback.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  <Button>Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="accent">Accent CTA</Button>
                  <Button variant="soft">Soft Emerald</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="destructive">
                    <Trash2 aria-hidden="true" />
                    Delete
                  </Button>
                  <Button variant="link">Link Action</Button>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 border-t border-border/70 pt-4">
                  <Button size="xs">Extra Small</Button>
                  <Button size="sm">Small</Button>
                  <Button size="default">Default</Button>
                  <Button size="lg" className="rounded-full px-6">
                    <ShoppingBag aria-hidden="true" />
                    Large Pill
                  </Button>
                  <Button disabled>Disabled</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <p className="text-overline">04 · Badges</p>
                <CardTitle>Semantic &amp; marketplace states</CardTitle>
                <CardDescription>
                  Consistent labels for conditions, moderation status, and
                  featured highlights.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap gap-2">
                  <Badge>Primary</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="accent">
                    <Sparkles aria-hidden="true" />
                    Featured
                  </Badge>
                  <Badge variant="success">
                    <Check aria-hidden="true" />
                    Verified
                  </Badge>
                  <Badge variant="warning">Review Needed</Badge>
                  <Badge variant="destructive">Suspended</Badge>
                  <Badge variant="outline">Outline</Badge>
                  <Badge variant="muted">Muted</Badge>
                </div>
                <div className="space-y-2.5 border-t border-border/70 pt-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    Condition &amp; listing status helpers:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <ConditionBadge condition="new" />
                    <ConditionBadge condition="like-new" />
                    <ConditionBadge condition="refurbished" />
                    <ConditionBadge condition="used" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <ListingStatusBadge status="active" />
                    <ListingStatusBadge status="pending" />
                    <ListingStatusBadge status="rejected" />
                    <ListingStatusBadge status="sold" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </Container>
      </Section>

      {/* 4. Forms & Dialogs */}
      <Section surface="surface">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <Card>
              <CardHeader>
                <p className="text-overline">05 · Forms</p>
                <CardTitle>Accessible form controls</CardTitle>
                <CardDescription>
                  Unified Input, Select, Textarea, Checkbox, and FormField error
                  states.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id="ds-title" label="Listing title" required>
                    <Input
                      id="ds-title"
                      placeholder="e.g. MacBook Air M2 16GB"
                    />
                  </FormField>
                  <FormField
                    id="ds-category"
                    label="Category"
                    required
                    hint="Active categories only"
                  >
                    <Select id="ds-category" defaultValue="electronics">
                      <option value="electronics">Electronics</option>
                      <option value="cameras">Cameras</option>
                      <option value="furniture">Furniture</option>
                    </Select>
                  </FormField>
                </div>
                <FormField
                  id="ds-price"
                  label="Price (BDT)"
                  error="Price must be greater than 0 BDT."
                >
                  <Input
                    id="ds-price"
                    type="number"
                    defaultValue={0}
                    aria-invalid="true"
                  />
                </FormField>
                <FormField id="ds-desc" label="Description">
                  <Textarea
                    id="ds-desc"
                    placeholder="Share condition, age, battery health, and included accessories…"
                  />
                </FormField>
                <div className="flex items-center gap-2.5 pt-1">
                  <Checkbox
                    id="ds-agree"
                    checked={agree}
                    onCheckedChange={(checked) => setAgree(checked === true)}
                  />
                  <Label htmlFor="ds-agree" className="font-normal">
                    I confirm this pre-owned item is authentic and accurately
                    described.
                  </Label>
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <Button variant="outline">Save Draft</Button>
                <Button>Submit Listing</Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <p className="text-overline">06 · Dialogs</p>
                <CardTitle>Modal interactions</CardTitle>
                <CardDescription>
                  Keyboard-accessible dialogs built on Base UI with backdrop blur
                  and smooth scale transitions.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Dialog>
                  <DialogTrigger
                    render={<Button variant="accent" className="w-full" />}
                  >
                    <Info aria-hidden="true" />
                    Open Confirmation Dialog
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Confirm seller approval?</DialogTitle>
                      <DialogDescription>
                        Approving this application promotes the account to an
                        active seller so they can publish listings immediately.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-xl border border-primary/15 bg-secondary/50 p-3.5 text-sm text-secondary-foreground">
                      This action notifies the applicant and updates their live
                      JWT permissions on the next request.
                    </div>
                    <DialogFooter>
                      <DialogClose render={<Button variant="outline" />}>
                        Cancel
                      </DialogClose>
                      <DialogClose
                        render={
                          <Button
                            onClick={() =>
                              toast.success("Seller application approved.")
                            }
                          />
                        }
                      >
                        Approve Seller
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <div className="rounded-xl border border-border/70 bg-muted/50 p-4 text-xs leading-relaxed text-muted-foreground">
                  <strong className="font-semibold text-heading">
                    Responsive container scale:
                  </strong>{" "}
                  Use <code className="font-mono">&lt;Container size=&quot;sm|md|lg|xl|full&quot; /&gt;</code>{" "}
                  to keep reading widths, marketplace grids, and dashboard views
                  aligned from 360px mobile to 1440px+ desktop.
                </div>
              </CardContent>
            </Card>
          </div>
        </Container>
      </Section>

      {/* 5. Product cards */}
      <Section>
        <Container>
          <SectionHeading
            overline="07 · Product Cards"
            title="Consistent marketplace listing cards"
            description="Fixed 4:3 image frames, semantic condition/status badges, wishlist toggle, BDT pricing, and verified seller footer."
            actions={
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSkeletons((prev) => !prev)}
              >
                {showSkeletons ? "Show Loaded Cards" : "Preview Loading State"}
              </Button>
            }
          />
          <div className="mt-8">
            {showSkeletons ? (
              <CardGridSkeleton count={4} />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {SAMPLE_PRODUCTS.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    href="/design-system"
                    wishlisted={wishlist.includes(item.id)}
                    onToggleWishlist={toggleWish}
                    onAction={(selected) =>
                      toast.success(`Selected "${selected.title}"`)
                    }
                    actionLabel="View"
                  />
                ))}
              </div>
            )}
          </div>
        </Container>
      </Section>

      {/* 6. Loading & Empty states */}
      <Section surface="secondary">
        <Container>
          <SectionHeading
            overline="08 · Feedback States"
            title="Loading & empty states"
            description="Honest, reassuring placeholders while fetching data or when a list has no matches."
          />
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-border/80 bg-card px-4 py-3">
                <span className="text-sm font-medium text-heading">
                  Inline spinner
                </span>
                <Spinner label="Syncing listings…" />
              </div>
              <PageLoadingState />
              <TableSkeleton rows={3} />
            </div>

            <div className="flex flex-col gap-6">
              <EmptyState
                icon={<Search className="size-6" aria-hidden="true" />}
                title="No matching listings found"
                description="Try adjusting your price range, switching categories, or clearing active filters to see more pre-owned items."
                actions={
                  <>
                    <Button variant="outline">Clear filters</Button>
                    <Button>Browse all listings</Button>
                  </>
                }
              />
              <EmptyState
                compact
                icon={<ShoppingBag className="size-5" aria-hidden="true" />}
                title="Your wishlist is empty"
                description="Tap the heart icon on any listing to save items for later."
              />
            </div>
          </div>
        </Container>
      </Section>
    </div>
  )
}
