import * as React from "react"
import type { Metadata } from "next"

import { CardGridSkeleton } from "@/components/feedback/loading-state"
import { Container } from "@/components/layout/container"
import { ListingsBrowserClient } from "@/components/marketplace/listings-browser-client"

export const metadata: Metadata = {
  title: "Browse Listings",
  description:
    "Browse verified pre-owned electronics, laptops, cameras, audio gear, furniture, fashion, and bikes on AmerBazar.",
}

export default function ListingsPage() {
  return (
    <React.Suspense
      fallback={
        <Container size="xl" className="py-12">
          <CardGridSkeleton count={8} />
        </Container>
      }
    >
      <ListingsBrowserClient />
    </React.Suspense>
  )
}
