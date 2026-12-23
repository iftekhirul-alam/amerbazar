import type { UserRole } from "@/lib/auth-types"

/**
 * Single source of truth for anything that appears in more than one place
 * (navbar, footer). Keeps links and copy from drifting apart.
 */
export const siteConfig = {
  name: "AmerBazar",
  tagline: "Community buy & sell marketplace for pre-owned goods.",
  description:
    "A starter workspace for AmerBazar, a community buy & sell marketplace for pre-owned goods.",
  contact: {
    phone: "",
    phoneHref: "",
    email: "hello@amerbazar.com",
    emailHref: "mailto:hello@amerbazar.com",
    address: "",
  },
}

export type NavLink = {
  title: string
  href: string
  /** Dashboard roots use exact matching so sibling pages highlight alone. */
  exact?: boolean
}

/** Links every visitor sees, signed in or not. */
export const mainNav: NavLink[] = [{ title: "Home", href: "/" }]

/** Extra links a signed-in user only sees for their own role. */
export const roleNav: Record<UserRole, NavLink[]> = {
  user: [{ title: "Dashboard", href: "/dashboard", exact: true }],
  seller: [{ title: "Dashboard", href: "/dashboard", exact: true }],
  admin: [{ title: "Dashboard", href: "/dashboard", exact: true }],
}

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Explore",
    links: [
      { title: "Home", href: "/" },
      { title: "Sign In", href: "/sign-in" },
      { title: "Sign Up", href: "/sign-up" },
    ],
  },
  {
    title: "Account",
    links: [
      { title: "Dashboard", href: "/dashboard" },
      { title: "Profile Settings", href: "/profile" },
    ],
  },
  {
    title: "Legal",
    links: [
      { title: "Privacy Policy", href: "/privacy" },
      { title: "Terms of Service", href: "/terms" },
    ],
  },
]

export type SocialName = "instagram" | "facebook" | "x" | "youtube"

export const socialLinks: { name: SocialName; label: string; href: string }[] = [
  { name: "instagram", label: "Instagram", href: "https://instagram.com" },
  { name: "facebook", label: "Facebook", href: "https://facebook.com" },
  { name: "x", label: "X", href: "https://x.com" },
  { name: "youtube", label: "YouTube", href: "https://youtube.com" },
]
