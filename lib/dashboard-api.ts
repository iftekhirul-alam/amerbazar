import {
  extractApiError,
  type ApiErrorPayload,
  type PaginationMeta,
} from "@/lib/api"
import { apiFetch } from "@/lib/api-client"
import type { SellerStatus, UserRole } from "@/lib/auth-types"
import type { CategoryRecord } from "@/lib/marketplace-types"

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"

export type OrderPaymentStatus = "unpaid" | "paid" | "failed" | "refunded"

export type OrderRecord = {
  id: string
  orderNumber: string
  buyerId: string
  sellerId: string
  listingId: string
  listingSnapshot: {
    title: string
    image: string
    price: number
    condition: string
  }
  amount: number
  currency: "BDT" | "USD"
  status: OrderStatus
  paymentStatus: OrderPaymentStatus
  shippingAddress: {
    fullName: string
    phone: string
    street: string
    city: string
    area?: string
    postalCode?: string
  }
  timeline: {
    status: OrderStatus
    at: string
    by: string | null
    note: string
  }[]
  createdAt: string
  updatedAt: string
}

export type PaymentRecord = {
  id: string
  orderId: string
  orderNumber?: string
  transactionId: string
  stripeSessionId?: string
  stripePaymentIntentId?: string
  amount: number
  currency: "BDT" | "USD"
  method: "stripe" | "sslcommerz" | "card" | "bkash" | "nagad"
  status: "pending" | "paid" | "failed" | "refunded"
  refundRefId?: string
  refundReason?: string
  paidAt: string | null
  refundedAt: string | null
  createdAt: string
}

export type ReviewRecord = {
  id: string
  orderId: string
  reviewerId: string
  sellerId: string
  listingId: string
  rating: number
  title: string
  comment: string
  createdAt: string
}

export type AdminUserRecord = {
  id: string
  name: string
  email: string
  role: UserRole
  sellerStatus: SellerStatus
  businessName: string
  isBanned: boolean
  banReason: string
  ratingAverage: number
  ratingCount: number
  createdAt: string
}

export type SellerApplicationAdminRecord = {
  id: string
  userId: string
  businessName: string
  businessDescription: string
  nidOrDocument?: string
  status: "pending" | "approved" | "rejected"
  reviewedBy: string | null
  reviewedAt: string | null
  rejectionReason: string
  createdAt: string
}

export type BuyerSummary = {
  totals: {
    orders: number
    activeOrders: number
    deliveredOrders: number
    wishlistCount: number
    reviewsWritten: number
    totalSpent: number
  }
  ordersByStatus: Record<string, number>
  recentOrders: {
    id: string
    orderNumber: string
    listingTitle: string
    listingImage: string
    amount: number
    currency: "BDT" | "USD"
    status: OrderStatus
    paymentStatus: OrderPaymentStatus
    createdAt: string
  }[]
}

export type SellerSummary = {
  totals: {
    listings: number
    activeListings: number
    pendingListings: number
    soldListings: number
    totalViews: number
    orders: number
    totalRevenue: number
    ratingAverage: number
    ratingCount: number
  }
  listingsByStatus: Record<string, number>
  ordersByStatus: Record<string, number>
  monthlyRevenue: { month: string; revenue: number; orders: number }[]
  recentOrders: {
    id: string
    orderNumber: string
    listingTitle: string
    amount: number
    currency: "BDT" | "USD"
    status: OrderStatus
    paymentStatus: OrderPaymentStatus
    createdAt: string
  }[]
}

export type AdminSummary = {
  totals: {
    users: number
    buyers: number
    sellers: number
    admins: number
    pendingSellerApplications: number
    activeCategories: number
    listings: number
    pendingListings: number
    activeListings: number
    orders: number
    paidPaymentsCount: number
    grossMerchandiseVolume: number
    reviews: number
  }
  usersByRole: Record<string, number>
  listingsByStatus: Record<string, number>
  ordersByStatus: Record<string, number>
  monthlyVolume: { month: string; volume: number; orders: number }[]
}

const DEFAULT_META: PaginationMeta = { page: 1, limit: 12, total: 0, pages: 1 }

async function parseJson<T>(res: Response, fallback: string): Promise<T> {
  const payload = (await res.json().catch(() => null)) as T | ApiErrorPayload
  if (!res.ok) {
    throw new Error(extractApiError(payload as ApiErrorPayload, fallback).message)
  }
  return payload as T
}

function qs(params: Record<string, string | number | boolean | undefined>) {
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") sp.set(k, String(v))
  }
  const s = sp.toString()
  return s ? `?${s}` : ""
}

export const dashboardApi = {
  // Summaries
  async getBuyerSummary(): Promise<BuyerSummary> {
    const res = await apiFetch("/api/dashboard/buyer/summary")
    return (await parseJson<{ data: BuyerSummary }>(res, "Could not load buyer summary.")).data
  },
  async getSellerSummary(): Promise<SellerSummary> {
    const res = await apiFetch("/api/dashboard/seller/summary")
    return (await parseJson<{ data: SellerSummary }>(res, "Could not load seller summary.")).data
  },
  async getAdminSummary(): Promise<AdminSummary> {
    const res = await apiFetch("/api/dashboard/admin/summary")
    return (await parseJson<{ data: AdminSummary }>(res, "Could not load admin summary.")).data
  },

  // Orders
  async placeOrder(input: {
    listingId: string
    shippingAddress: OrderRecord["shippingAddress"]
  }): Promise<OrderRecord> {
    const res = await apiFetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
    return (await parseJson<{ data: OrderRecord }>(res, "Could not place order.")).data
  },
  async listMyOrders(params: { status?: string; page?: number; limit?: number } = {}) {
    const res = await apiFetch(`/api/orders/me${qs(params)}`)
    const p = await parseJson<{ data?: OrderRecord[]; meta?: PaginationMeta }>(res, "Could not load orders.")
    return { items: p.data ?? [], meta: p.meta ?? DEFAULT_META }
  },
  async listSalesOrders(params: { status?: string; page?: number; limit?: number } = {}) {
    const res = await apiFetch(`/api/orders/sales${qs(params)}`)
    const p = await parseJson<{ data?: OrderRecord[]; meta?: PaginationMeta }>(res, "Could not load sales.")
    return { items: p.data ?? [], meta: p.meta ?? DEFAULT_META }
  },
  async listAdminOrders(params: { status?: string; paymentStatus?: string; page?: number; limit?: number } = {}) {
    const res = await apiFetch(`/api/orders/admin${qs(params)}`)
    const p = await parseJson<{ data?: OrderRecord[]; meta?: PaginationMeta }>(res, "Could not load orders.")
    return { items: p.data ?? [], meta: p.meta ?? DEFAULT_META }
  },
  async getOrderById(id: string): Promise<OrderRecord> {
    const res = await apiFetch(`/api/orders/${encodeURIComponent(id)}`)
    return (await parseJson<{ data: OrderRecord }>(res, "Order not found.")).data
  },
  async shipOrder(id: string, note?: string): Promise<OrderRecord> {
    const res = await apiFetch(`/api/orders/${encodeURIComponent(id)}/ship`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note ? { note } : {}),
    })
    return (await parseJson<{ data: OrderRecord }>(res, "Could not mark order shipped.")).data
  },
  async deliverOrder(id: string, note?: string): Promise<OrderRecord> {
    const res = await apiFetch(`/api/orders/${encodeURIComponent(id)}/deliver`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note ? { note } : {}),
    })
    return (await parseJson<{ data: OrderRecord }>(res, "Could not confirm delivery.")).data
  },
  async cancelOrder(id: string, note?: string): Promise<OrderRecord> {
    const res = await apiFetch(`/api/orders/${encodeURIComponent(id)}/cancel`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note ? { note } : {}),
    })
    return (await parseJson<{ data: OrderRecord }>(res, "Could not cancel order.")).data
  },

  // Payments
  async initStripeCheckout(
    orderId: string
  ): Promise<{ payment: PaymentRecord; sessionId: string; checkoutUrl: string }> {
    const res = await apiFetch("/api/payments/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    })
    return (
      await parseJson<{
        data: { payment: PaymentRecord; sessionId: string; checkoutUrl: string }
      }>(res, "Could not initialize Stripe Checkout.")
    ).data
  },
  async verifyStripeSession(input: {
    sessionId: string
    orderId?: string
  }): Promise<{
    ok: boolean
    alreadyPaid: boolean
    orderId: string
    transactionId: string
    payment: PaymentRecord
  }> {
    const res = await apiFetch("/api/payments/stripe/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
    return (
      await parseJson<{
        data: {
          ok: boolean
          alreadyPaid: boolean
          orderId: string
          transactionId: string
          payment: PaymentRecord
        }
      }>(res, "Could not verify Stripe payment.")
    ).data
  },
  async listMyPayments(
    params: { status?: string; method?: string; page?: number; limit?: number } = {}
  ) {
    const res = await apiFetch(`/api/payments/me${qs(params)}`)
    const p = await parseJson<{ data?: PaymentRecord[]; meta?: PaginationMeta }>(
      res,
      "Could not load payment history."
    )
    return { items: p.data ?? [], meta: p.meta ?? DEFAULT_META }
  },
  async refundPayment(id: string, reason: string): Promise<PaymentRecord> {
    const res = await apiFetch(`/api/payments/${encodeURIComponent(id)}/refund`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    })
    return (await parseJson<{ data: PaymentRecord }>(res, "Could not refund payment.")).data
  },
  async downloadPaymentReceipt(id: string, orderNumber?: string): Promise<void> {
    const res = await apiFetch(`/api/payments/${encodeURIComponent(id)}/receipt`)
    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as ApiErrorPayload
      throw new Error(
        extractApiError(payload, "Could not download PDF receipt.").message
      )
    }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    const safeOrder = (orderNumber || id).replace(/[^A-Za-z0-9-_]/g, "")
    a.href = url
    a.download = `amerbazar-receipt-${safeOrder}.pdf`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  },
  async getPaymentByOrder(orderId: string): Promise<PaymentRecord | null> {
    const res = await apiFetch(`/api/payments/order/${encodeURIComponent(orderId)}`)
    if (res.status === 404) return null
    return (await parseJson<{ data: PaymentRecord }>(res, "Could not load payment.")).data
  },
  async listPayments(params: { status?: string; method?: string; page?: number; limit?: number } = {}) {
    const res = await apiFetch(`/api/payments${qs(params)}`)
    const p = await parseJson<{ data?: PaymentRecord[]; meta?: PaginationMeta }>(res, "Could not load transactions.")
    return { items: p.data ?? [], meta: p.meta ?? DEFAULT_META }
  },
  async updatePaymentStatus(id: string, status: PaymentRecord["status"]): Promise<PaymentRecord> {
    const res = await apiFetch(`/api/payments/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    return (await parseJson<{ data: PaymentRecord }>(res, "Could not update payment status.")).data
  },

  // Reviews
  async submitReview(input: { orderId: string; rating: number; title?: string; comment: string }): Promise<ReviewRecord> {
    const res = await apiFetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
    return (await parseJson<{ data: ReviewRecord }>(res, "Could not submit review.")).data
  },
  async listReviewsByListing(listingId: string): Promise<ReviewRecord[]> {
    const res = await apiFetch(`/api/reviews/listing/${encodeURIComponent(listingId)}`)
    return (await parseJson<{ data?: ReviewRecord[] }>(res, "Could not load reviews.")).data ?? []
  },
  async listReviewsBySeller(sellerId: string): Promise<ReviewRecord[]> {
    const res = await apiFetch(`/api/reviews/seller/${encodeURIComponent(sellerId)}`)
    return (await parseJson<{ data?: ReviewRecord[] }>(res, "Could not load reviews.")).data ?? []
  },
  async deleteReview(id: string): Promise<void> {
    const res = await apiFetch(`/api/reviews/${encodeURIComponent(id)}`, { method: "DELETE" })
    await parseJson(res, "Could not delete review.")
  },

  // Admin Users
  async listUsers(params: { role?: string; q?: string; page?: number; limit?: number } = {}) {
    const res = await apiFetch(`/api/users${qs(params)}`)
    const p = await parseJson<{ data?: AdminUserRecord[]; meta?: PaginationMeta }>(res, "Could not load users.")
    return { items: p.data ?? [], meta: p.meta ?? DEFAULT_META }
  },
  async setUserBan(id: string, isBanned: boolean, banReason?: string): Promise<AdminUserRecord> {
    const res = await apiFetch(`/api/users/${encodeURIComponent(id)}/ban`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isBanned, ...(banReason ? { banReason } : {}) }),
    })
    return (await parseJson<{ data: AdminUserRecord }>(res, "Could not update ban state.")).data
  },
  async setUserRole(id: string, role: UserRole, sellerStatus: SellerStatus): Promise<AdminUserRecord> {
    const res = await apiFetch(`/api/users/${encodeURIComponent(id)}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, sellerStatus }),
    })
    return (await parseJson<{ data: AdminUserRecord }>(res, "Could not update user role.")).data
  },

  // Admin Seller Applications
  async listSellerApplications(params: { status?: string; page?: number; limit?: number } = {}) {
    const res = await apiFetch(`/api/seller-applications${qs(params)}`)
    const p = await parseJson<{ data?: SellerApplicationAdminRecord[]; meta?: PaginationMeta }>(res, "Could not load seller applications.")
    return { items: p.data ?? [], meta: p.meta ?? DEFAULT_META }
  },
  async reviewSellerApplication(id: string, status: "approved" | "rejected", rejectionReason?: string) {
    const res = await apiFetch(`/api/seller-applications/${encodeURIComponent(id)}/review`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, ...(rejectionReason ? { rejectionReason } : {}) }),
    })
    return (await parseJson<{ data: SellerApplicationAdminRecord }>(res, "Could not review application.")).data
  },

  // Admin Categories
  async listAdminCategories(): Promise<CategoryRecord[]> {
    const res = await apiFetch("/api/categories?includeInactive=true")
    return (await parseJson<{ data?: CategoryRecord[] }>(res, "Could not load categories.")).data ?? []
  },
  async createCategory(input: { name: string; description?: string; image?: string; isActive?: boolean }): Promise<CategoryRecord> {
    const res = await apiFetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
    return (await parseJson<{ data: CategoryRecord }>(res, "Could not create category.")).data
  },
  async updateCategory(id: string, input: Partial<{ name: string; description: string; image: string; isActive: boolean }>): Promise<CategoryRecord> {
    const res = await apiFetch(`/api/categories/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
    return (await parseJson<{ data: CategoryRecord }>(res, "Could not update category.")).data
  },
  async deleteCategory(id: string): Promise<void> {
    const res = await apiFetch(`/api/categories/${encodeURIComponent(id)}`, { method: "DELETE" })
    await parseJson(res, "Could not delete category.")
  },
}
