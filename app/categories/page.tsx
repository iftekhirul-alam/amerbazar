import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Tag } from "lucide-react"

import { EmptyState } from "@/components/feedback/empty-state"
import { Container, Section } from "@/components/layout/container"
import { Badge } from "@/components/ui/badge"
import { ButtonLink } from "@/components/ui/button-link"
import { fetchServerCategories } from "@/lib/server-marketplace"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Categories",
  description: "Explore all pre-owned marketplace categories on AmerBazar.",
}

export default async function CategoriesPage() {
  const categories = await fetchServerCategories()

  return (
    <div>
      <Section surface="mesh" className="py-12 md:py-16">
        <Container size="xl">
          <Badge variant="secondary" className="mb-3">
            {categories.length}{" "}
            {categories.length === 1 ? "active category" : "active categories"}
          </Badge>
          <h1 className="type-display">Shop by category</h1>
          <p className="type-body mt-3 max-w-2xl text-base">
            Categories are fetched live from AmerBazar-Server to organize
            verified pre-owned listings.
          </p>
        </Container>
      </Section>

      <Section>
        <Container size="xl">
          {categories.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/listings?category=${category.slug}`}
                  className="group card-interactive shadow-surface flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    {category.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- dynamic backend image URL
                      <img
                        src={category.image}
                        alt={category.name}
                        className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-secondary/60 text-primary">
                        <Tag className="size-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-heading text-base font-semibold text-heading transition-colors group-hover:text-primary">
                      {category.name}
                    </h2>
                    {category.description ? (
                      <p className="mt-1.5 flex-1 text-sm text-muted-foreground">
                        {category.description}
                      </p>
                    ) : null}
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                      Browse items
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Tag className="size-6" aria-hidden="true" />}
              title="No active categories yet"
              description="Categories created by an administrator in AmerBazar-Server will appear here automatically."
              actions={
                <ButtonLink href="/listings" variant="outline" className="rounded-full">
                  Go to Browse Listings
                </ButtonLink>
              }
            />
          )}
        </Container>
      </Section>
    </div>
  )
}
