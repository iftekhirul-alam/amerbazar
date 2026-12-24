"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Menu as MenuIcon } from "lucide-react"

import { useAuth } from "@/components/auth/use-auth"
import { Logo } from "@/components/brand/logo"
import { NavLink } from "@/components/layout/nav-link"
import { NavbarSearch } from "@/components/layout/navbar-search"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { dashboardPathFor, roleLabels } from "@/lib/roles"
import { mainNav, roleNav } from "@/lib/site-config"

export function MobileNav() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const [open, setOpen] = React.useState(false)

  const close = () => setOpen(false)
  const links = user ? [...mainNav, ...roleNav[user.role]] : mainNav

  async function handleSignOut() {
    await signOut()
    setOpen(false)
    router.push("/")
    router.refresh()
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open navigation menu"
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>

      <SheetContent side="right" className="w-80 p-0">
        <SheetHeader className="border-b border-border/70">
          <SheetTitle render={<div />}>
            <Logo />
          </SheetTitle>
          <SheetDescription className="sr-only">
            Site navigation, search, and account actions
          </SheetDescription>
        </SheetHeader>

        <div className="border-b border-border/70 p-3">
          <NavbarSearch className="w-full" onSubmitted={close} />
        </div>

        <nav aria-label="Mobile" className="flex flex-col gap-1 p-3">
          {links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              title={link.title}
              exact={link.exact}
              onClick={close}
              className="rounded-xl px-3 py-2.5"
            />
          ))}
        </nav>

        <div className="mt-auto border-t border-border/70 p-3">
          {user ? (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2.5 px-3 py-2">
                <Avatar>
                  {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                  <AvatarFallback className="bg-secondary text-secondary-foreground">
                    {user.name.slice(0, 1).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                      {roleLabels[user.role]}
                    </Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
              <NavLink
                href={dashboardPathFor(user.role)}
                title="Dashboard"
                onClick={close}
                className="rounded-xl px-3 py-2.5"
              />
              {user.role !== "admin" &&
              !(user.role === "seller" && user.sellerStatus === "approved") ? (
                <NavLink
                  href="/become-a-seller"
                  title={
                    user.sellerStatus === "pending"
                      ? "Seller Application"
                      : "Become a Seller"
                  }
                  onClick={close}
                  className="rounded-xl px-3 py-2.5"
                />
              ) : null}
              <NavLink
                href="/profile"
                title="Profile Settings"
                onClick={close}
                className="rounded-xl px-3 py-2.5"
              />
              <Button
                variant="ghost"
                className="justify-start px-3 text-destructive hover:text-destructive"
                onClick={handleSignOut}
              >
                Log out
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <ButtonLink href="/sign-in" variant="outline" onClick={close}>
                Login
              </ButtonLink>
              <ButtonLink
                href="/sign-up"
                onClick={close}
                className="rounded-full"
              >
                Register
              </ButtonLink>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
