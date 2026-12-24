/**
 * Application roles & seller status types matching `amerbazar-server`.
 */
export type UserRole = "user" | "seller" | "admin"

export type SellerStatus = "none" | "pending" | "approved" | "rejected"

export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  sellerStatus: SellerStatus
  isBanned: boolean
  image?: string | null
  phone?: string
  address?: string
  businessName?: string
  businessDescription?: string
}

type SessionUser = {
  id: string
  name: string
  email: string
  role?: string | null
  sellerStatus?: string | null
  isBanned?: boolean | null
  image?: string | null
  phone?: string | null
  address?: string | null
  businessName?: string | null
  businessDescription?: string | null
}

const ROLE_ORDER: UserRole[] = ["user", "seller", "admin"]

/** Every known role on the account, lowest privilege first. */
export function parseRoles(value: string | null | undefined): UserRole[] {
  const stored = (value ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)

  return ROLE_ORDER.filter((role) => stored.includes(role))
}

/** The role that decides which dashboard and nav links the user gets. */
export function primaryRole(value: string | null | undefined): UserRole {
  const roles = parseRoles(value)
  return roles.at(-1) ?? "user"
}

export function normalizeSellerStatus(
  value: string | null | undefined
): SellerStatus {
  if (value === "pending" || value === "approved" || value === "rejected") {
    return value
  }
  return "none"
}

export function toAuthUser(user: SessionUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: primaryRole(user.role),
    sellerStatus: normalizeSellerStatus(user.sellerStatus),
    isBanned: Boolean(user.isBanned),
    image: user.image ?? null,
    phone: user.phone ?? "",
    address: user.address ?? "",
    businessName: user.businessName ?? "",
    businessDescription: user.businessDescription ?? "",
  }
}
