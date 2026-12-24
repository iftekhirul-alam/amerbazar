import { HomePageClient } from "@/components/home/home-page-client"
import {
  fetchServerCategories,
  fetchServerListings,
} from "@/lib/server-marketplace"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [categories, featuredResult] = await Promise.all([
    fetchServerCategories(),
    fetchServerListings({ featured: true, limit: 8, sort: "newest" }),
  ])

  let featuredListings = featuredResult.items
  if (featuredListings.length === 0) {
    const latest = await fetchServerListings({ limit: 8, sort: "newest" })
    featuredListings = latest.items
  }

  return (
    <HomePageClient
      featuredListings={featuredListings}
      categories={categories}
    />
  )
}
