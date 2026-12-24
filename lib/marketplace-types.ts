import type {
  ListingCondition,
  ListingStatus,
} from "@/components/marketplace/status-badges"
import type { PaginationMeta } from "@/lib/api"

export type CategoryRecord = {
  id: string
  name: string
  slug: string
  description: string
  image: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type ListingRecord = {
  id: string
  title: string
  slug: string
  description: string
  images: string[]
  price: number
  currency: "BDT" | "USD"
  categoryId: string
  condition: ListingCondition
  location: string
  sellerId: string
  status: ListingStatus
  rejectionReason: string
  isFeatured: boolean
  views: number
  ratingAverage: number
  ratingCount: number
  approvedAt: string | null
  createdAt: string
  updatedAt: string
}

export type PublicUserRecord = {
  id: string
  name: string
  profileImage: string | null
  role: "user" | "seller" | "admin"
  sellerStatus: "none" | "pending" | "approved" | "rejected"
  businessName: string
  businessDescription: string
  ratingAverage: number
  ratingCount: number
  memberSince: string
}

export type WishlistListingRecord = {
  id: string
  title: string
  slug: string
  price: number
  currency: "BDT" | "USD"
  condition: ListingCondition
  location: string
  images: string[]
  status: ListingStatus
  categoryId: string
  sellerId: string
  createdAt: string
}

export type ListingSort = "newest" | "price-asc" | "price-desc" | "popular"

export type ListingQueryParams = {
  q?: string
  categoryId?: string
  condition?: ListingCondition
  status?: ListingStatus
  minPrice?: number
  maxPrice?: number
  location?: string
  featured?: boolean
  sort?: ListingSort
  page?: number
  limit?: number
}

export type PaginatedResponse<T> = {
  data: T[]
  meta: PaginationMeta
}
