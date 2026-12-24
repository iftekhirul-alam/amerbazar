import * as React from "react"
import type { Metadata } from "next"

import { CardGridSkeleton } from "@/components/feedback/loading-state"
import { Container } from "@/components/layout/container"
import { ListingsBrowserClient } from "@/components/marketplace/listings-browser-client"
import { fetchServerCategories } from "@/lib/server-marketplace"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Browse Listings",
  description:
    "Browse verified pre-owned electronics, laptops, cameras, audio gear, furniture, fashion, and bikes on AmerBazar.",
}

export default async function ListingsPage() {
  const categories = await fetchServerCategories()

  return (
    <React.Suspense
      fallback={
        <Container size="xl" className="py-12">
          <CardGridSkeleton count={8} />
        </Container>
      }
    >
      <ListingsBrowserClient categories={categories} />
    </React.Suspense>
  )
}
