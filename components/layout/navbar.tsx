"use client"

import * as React from "react"
import Link from "next/link"
import { Search, X } from "lucide-react"

import { useAuth } from "@/components/auth/use-auth"
import { Logo } from "@/components/brand/logo"
import { Container } from "@/components/layout/container"
import { MobileNav } from "@/components/layout/mobile-nav"
import { NavLink } from "@/components/layout/nav-link"
import { NavbarSearch } from "@/components/layout/navbar-search"
import { NotificationBell } from "@/components/layout/notification-bell"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { UserMenu } from "@/components/layout/user-menu"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { mainNav, roleNav } from "@/lib/site-config"

export function Navbar() {
  const { user, isLoading } = useAuth()
  const [searchOpen, setSearchOpen] = React.useState(false)

  const links = user ? [...mainNav, ...roleNav[user.role]] : mainNav

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/85 backdrop-blur-xl supports-backdrop-filter:bg-background/70">
      <Container size="xl" className="flex h-16 items-center gap-3 lg:gap-4">
        <Link href="/" className="shrink-0" aria-label="AmerBazar home">
          <Logo priority />
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              title={link.title}
              exact={link.exact}
              className="px-3 text-sm whitespace-nowrap"
            />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {/* Full inline search on wide desktop */}
          <NavbarSearch className="hidden w-56 xl:flex 2xl:w-64" />

          {/* Expandable search button on tablet & laptop */}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={searchOpen ? "Close search bar" : "Open search bar"}
            aria-expanded={searchOpen}
            className="rounded-full xl:hidden"
          >
            {searchOpen ? <X className="size-4" /> : <Search className="size-4" />}
          </Button>

          <ThemeToggle />

          {user ? <NotificationBell /> : null}

          {isLoading ? (
            <div
              aria-hidden="true"
              className="hidden h-8 w-28 animate-pulse rounded-full bg-muted sm:block"
            />
          ) : user ? (
            <div className="hidden sm:block">
              <UserMenu user={user} />
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <ButtonLink href="/sign-in" variant="ghost" size="sm">
                Login
              </ButtonLink>
              <ButtonLink
                href="/sign-up"
                size="sm"
                className="rounded-full px-4"
              >
                Register
              </ButtonLink>
            </div>
          )}

          <MobileNav />
        </div>
      </Container>

      {searchOpen ? (
        <div className="border-t border-border/70 bg-background/95 py-2.5 xl:hidden">
          <Container size="xl">
            <NavbarSearch
              className="w-full"
              onSubmitted={() => setSearchOpen(false)}
            />
          </Container>
        </div>
      ) : null}
    </header>
  )
}
