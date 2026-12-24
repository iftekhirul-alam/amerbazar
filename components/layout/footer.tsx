import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import { Container } from "@/components/layout/container"
import { NewsletterForm } from "@/components/layout/newsletter-form"
import { SocialIcon } from "@/components/social-icon"
import { footerNav, siteConfig, socialLinks } from "@/lib/site-config"

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative border-t border-border/70 bg-card/70">
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-primary/45 to-transparent"
      />

      <Container size="xl" className="py-12 md:py-16">
        {/* Newsletter banner */}
        <div className="mb-12 grid gap-6 rounded-2xl border border-primary/15 bg-secondary/45 p-6 md:grid-cols-[1.1fr_0.9fr] md:items-center md:p-8">
          <div>
            <p className="text-overline">Stay in the loop</p>
            <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-heading sm:text-2xl">
              Fresh pre-owned finds, straight to your inbox.
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Join neighbors across Bangladesh receiving weekly curated deals
              and safe-trading tips.
            </p>
          </div>
          <NewsletterForm />
        </div>

        {/* Main footer columns */}
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-2 space-y-4 md:col-span-4 lg:col-span-2">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {siteConfig.description}
            </p>
            <ul className="flex items-center gap-2 pt-1">
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={social.label}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-secondary hover:text-primary"
                  >
                    <SocialIcon name={social.name} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {footerNav.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3 className="text-sm font-semibold text-heading">
                {group.title}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-2 sm:col-span-1">
            <h3 className="text-sm font-semibold text-heading">Contact</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              {siteConfig.contact.address ? (
                <li className="flex gap-2">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{siteConfig.contact.address}</span>
                </li>
              ) : null}
              {siteConfig.contact.phone ? (
                <li className="flex gap-2">
                  <Phone
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <a
                    href={siteConfig.contact.phoneHref}
                    className="transition-colors hover:text-primary"
                  >
                    {siteConfig.contact.phone}
                  </a>
                </li>
              ) : null}
              <li className="flex gap-2">
                <Mail
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <a
                  href={siteConfig.contact.emailHref}
                  className="transition-colors hover:text-primary"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      <div className="border-t border-border/70">
        <Container
          size="xl"
          className="flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            © {year} {siteConfig.name} ({siteConfig.banglaName}). All rights
            reserved.
          </p>
          <p>{siteConfig.tagline}</p>
        </Container>
      </div>
    </footer>
  )
}
