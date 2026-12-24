import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Container, Section } from "@/components/layout/container"
import { Badge } from "@/components/ui/badge"
import { MOCK_CATEGORIES } from "@/lib/mock-data"

export const metadata: Metadata = {
  title: "Categories",
  description: "Explore all pre-owned marketplace categories on AmerBazar.",
}

export default function CategoriesPage() {
  const totalItems = MOCK_CATEGORIES.reduce((sum, cat) => sum + cat.count, 0)

  return (
    <div>
      <Section surface="mesh" className="py-12 md:py-16">
        <Container size="xl">
          <Badge variant="secondary" className="mb-3">
            {MOCK_CATEGORIES.length} categories · {totalItems}+ items
          </Badge>
          <h1 className="text-display">Shop by category</h1>
          <p className="text-body mt-3 max-w-2xl text-base">
            From laptops and mirrorless cameras to solid wood furniture and city
            commuter bikes, jump straight into the category you need.
          </p>
        </Container>
      </Section>

      <Section>
        <Container size="xl">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MOCK_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/listings?category=${category.slug}`}
                className="group card-interactive shadow-surface flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card"
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash category image */}
                  <img
                    src={category.image}
                    alt={category.name}
                    className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-heading text-base font-semibold text-heading transition-colors group-hover:text-primary">
                      {category.name}
                    </h2>
                    <Badge variant="secondary">{category.count}</Badge>
                  </div>
                  <p className="mt-1.5 flex-1 text-sm text-muted-foreground">
                    {category.description}
                  </p>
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
        </Container>
      </Section>
    </div>
  )
}
