import type { AuthUser, SellerStatus, UserRole } from "@/lib/auth-types"

/** Where each role lands after sign-in and from the profile dropdown. */
export function dashboardPathFor(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin"
    case "seller":
      return "/dashboard/seller"
    case "user":
    default:
      return "/dashboard/user"
  }
}

/**
 * Only allow same-site absolute paths (`//evil.com` is protocol-relative).
 */
export function safeNextPath(next?: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return null
  }
  return next
}

export function isApprovedSeller(user: Pick<AuthUser, "role" | "sellerStatus"> | null): boolean {
  if (!user) return false
  return (
    user.role === "admin" ||
    (user.role === "seller" && user.sellerStatus === "approved")
  )
}

export const roleLabels: Record<UserRole, string> = {
  user: "Buyer",
  seller: "Seller",
  admin: "Admin",
}

export const sellerStatusLabels: Record<SellerStatus, string> = {
  none: "",
  pending: "Pending Approval",
  approved: "Approved Seller",
  rejected: "Application Rejected",
}
