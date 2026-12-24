import type { UserRole } from "@/lib/auth-types"

/**
 * Single source of truth for anything that appears in more than one place
 * (navbar, footer). Keeps links and copy from drifting apart.
 */
export const siteConfig = {
  name: "AmerBazar",
  banglaName: "আমার বাজার",
  tagline: "Community buy & sell marketplace for pre-owned goods.",
  description:
    "AmerBazar (আমার বাজার) is Bangladesh's trusted community marketplace for buying and selling verified pre-owned electronics, furniture, fashion, bikes, and everyday essentials.",
  contact: {
    phone: "+880 1700-123456",
    phoneHref: "tel:+8801700123456",
    email: "hello@amerbazar.com",
    emailHref: "mailto:hello@amerbazar.com",
    address: "Road 11, Banani, Dhaka 1213, Bangladesh",
  },
}

export type NavLink = {
  title: string
  href: string
  /** Dashboard roots use exact matching so sibling pages highlight alone. */
  exact?: boolean
}

/** Links every visitor sees, signed in or not. */
export const mainNav: NavLink[] = [
  { title: "Home", href: "/", exact: true },
  { title: "Browse Listings", href: "/listings" },
  { title: "Categories", href: "/categories" },
  { title: "About Us", href: "/about" },
  { title: "Contact", href: "/contact" },
]

/** Extra links a signed-in user only sees for their own role. */
export const roleNav: Record<UserRole, NavLink[]> = {
  user: [{ title: "Dashboard", href: "/dashboard", exact: true }],
  seller: [{ title: "Dashboard", href: "/dashboard", exact: true }],
  admin: [{ title: "Dashboard", href: "/dashboard", exact: true }],
}

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Quick Links",
    links: [
      { title: "Home", href: "/" },
      { title: "Browse Listings", href: "/listings" },
      { title: "Categories", href: "/categories" },
      { title: "About Us", href: "/about" },
      { title: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { title: "Login", href: "/sign-in" },
      { title: "Register", href: "/sign-up" },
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
  { name: "facebook", label: "Facebook", href: "https://facebook.com" },
  { name: "x", label: "X", href: "https://x.com" },
  { name: "instagram", label: "Instagram", href: "https://instagram.com" },
  { name: "youtube", label: "YouTube", href: "https://youtube.com" },
]
