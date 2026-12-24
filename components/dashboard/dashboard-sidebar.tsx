"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Bell,
  CreditCard,
  Heart,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tags,
  Users,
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
    { title: "Overview", href: "/dashboard/user", icon: LayoutDashboard, exact: true },
    { title: "Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { title: "Payments", href: "/dashboard/user/payments", icon: CreditCard },
    { title: "Messages", href: "/dashboard/messages", icon: Mail },
    { title: "Notifications", href: "/dashboard/notifications", icon: Bell },
    { title: "Reviews", href: "/dashboard/user/reviews", icon: MessageSquare },
    { title: "Wishlist", href: "/dashboard/user/wishlist", icon: Heart },
    { title: "Become a Seller", href: "/become-a-seller", icon: Store },
    { title: "Profile", href: "/profile", icon: Settings, exact: true },
  ],
  seller: [
    { title: "Overview", href: "/dashboard/seller", icon: LayoutDashboard, exact: true },
    { title: "Listings", href: "/dashboard/seller/listings", icon: Package },
    { title: "Sales", href: "/dashboard/seller/sales", icon: Store },
    { title: "Purchases", href: "/dashboard/seller/purchases", icon: ShoppingBag },
    { title: "Messages", href: "/dashboard/messages", icon: Mail },
    { title: "Notifications", href: "/dashboard/notifications", icon: Bell },
    { title: "Profile", href: "/profile", icon: Settings, exact: true },
  ],
  admin: [
    { title: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
    { title: "Users", href: "/dashboard/admin/users", icon: Users },
    { title: "Sellers", href: "/dashboard/admin/sellers", icon: Store },
    { title: "Listings", href: "/dashboard/admin/listings", icon: ShieldCheck },
    { title: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    { title: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { title: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    { title: "Reviews", href: "/dashboard/admin/reviews", icon: MessageSquare },
    { title: "Notifications", href: "/dashboard/notifications", icon: Bell },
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
            Seller Hub
          </span>
        ) : role === "admin" ? (
          "Admin Console"
        ) : (
          "Buyer Hub"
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
