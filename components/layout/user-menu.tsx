"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Store,
} from "lucide-react"

import { useAuth } from "@/components/auth/use-auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { AuthUser } from "@/lib/auth-types"
import {
  dashboardPathFor,
  isApprovedSeller,
  roleLabels,
  sellerStatusLabels,
} from "@/lib/roles"

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function UserMenu({ user }: { user: AuthUser }) {
  const { signOut } = useAuth()
  const router = useRouter()

  const dashboardHref = dashboardPathFor(user.role)
  const showSellerLink = user.role !== "admin" && !isApprovedSeller(user)

  async function handleSignOut() {
    await signOut()
    toast.success("Signed out.")
    router.push("/")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-9 gap-2 rounded-full pr-2.5 pl-1"
            aria-label="Open profile menu"
          />
        }
      >
        <Avatar size="sm">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-secondary text-secondary-foreground">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">
          {user.name}
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-68">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <Avatar>
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback className="bg-secondary text-secondary-foreground">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                {roleLabels[user.role]}
              </Badge>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            {user.role === "seller" && user.sellerStatus !== "none" ? (
              <Badge
                variant={
                  user.sellerStatus === "approved"
                    ? "success"
                    : user.sellerStatus === "rejected"
                      ? "destructive"
                      : "warning"
                }
                className="mt-1 px-1.5 py-0 text-[10px]"
              >
                {sellerStatusLabels[user.sellerStatus]}
              </Badge>
            ) : null}
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link href={dashboardHref} />}>
          <LayoutDashboard />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/dashboard/user/wishlist" />}>
          <Heart />
          Wishlist
        </DropdownMenuItem>
        {isApprovedSeller(user) && user.role !== "admin" ? (
          <DropdownMenuItem render={<Link href="/dashboard/seller/listings" />}>
            <Store />
            My Listings
          </DropdownMenuItem>
        ) : null}
        {user.role === "admin" ? (
          <DropdownMenuItem render={<Link href="/dashboard/admin/listings" />}>
            <ShieldCheck />
            Moderate Listings
          </DropdownMenuItem>
        ) : null}
        {showSellerLink ? (
          <DropdownMenuItem render={<Link href="/become-a-seller" />}>
            <Store />
            {user.sellerStatus === "pending"
              ? "Seller Application Status"
              : "Become a Seller"}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem render={<Link href="/profile" />}>
          <Settings />
          Profile Settings
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
