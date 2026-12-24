"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Heart,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  Store,
} from "lucide-react"

import { cn } from "@/lib/utils"

type DashboardRole = "user" | "seller" | "admin"

type NavItem = {
  title: string
  href: string
  icon: typeof LayoutDashboard
  exact?: boolean
}

const navByRole: Record<DashboardRole, NavItem[]> = {
  user: [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
    { title: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
    { title: "Become a Seller", href: "/become-a-seller", icon: Store },
    { title: "Settings", href: "/profile", icon: Settings, exact: true },
  ],
  seller: [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
    { title: "My Listings", href: "/dashboard/listings", icon: Package },
    { title: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
    { title: "Settings", href: "/profile", icon: Settings, exact: true },
  ],
  admin: [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
    {
      title: "Moderate Listings",
      href: "/dashboard/admin/listings",
      icon: ShieldCheck,
    },
    { title: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
    { title: "Settings", href: "/profile", icon: Settings, exact: true },
  ],
}

function isActive(pathname: string, href: string, exact = false) {
  if (exact) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Role-aware sidebar shared by every dashboard page. */
export function DashboardSidebar({ role }: { role: DashboardRole }) {
  const pathname = usePathname()
  const items = navByRole[role]

  return (
    <nav
      aria-label="Dashboard"
      className="flex gap-1 overflow-x-auto rounded-xl border bg-card p-1.5 shadow-sm lg:sticky lg:top-24 lg:flex-col lg:overflow-visible"
    >
      <p className="hidden px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase lg:block">
        {role === "seller" ? (
          <span className="inline-flex items-center gap-1.5">
            <Store className="size-3.5" aria-hidden="true" />
            Seller
          </span>
        ) : role === "admin" ? (
          "Admin"
        ) : (
          "Buyer"
        )}
      </p>
      {items.map((item) => {
        const active = isActive(pathname, item.href, item.exact)
        const Icon = item.icon

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {item.title}
          </Link>
        )
      })}
    </nav>
  )
}
