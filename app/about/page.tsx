import type { Metadata } from "next"
import { BadgeCheck, HeartHandshake, Leaf, ShieldCheck } from "lucide-react"

import { Container, Section, SectionHeading } from "@/components/layout/container"
import { Badge } from "@/components/ui/badge"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about AmerBazar's mission to build Bangladesh's most trusted community marketplace for pre-owned goods.",
}

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Trust first",
    description:
      "Every seller application and listing is reviewed before reaching buyers so you can shop without guesswork.",
  },
  {
    icon: Leaf,
    title: "Circular economy",
    description:
      "Extending the life of quality electronics, furniture, and fashion saves money and reduces waste across our cities.",
  },
  {
    icon: HeartHandshake,
    title: "Fair local pricing",
    description:
      "Direct neighbor-to-neighbor trade means transparent BDT prices and genuine community accountability.",
  },
  {
    icon: BadgeCheck,
    title: "Simple, calm design",
    description:
      "No cluttered banners or noisy classifieds — just honest product details, clear condition grades, and verified reviews.",
  },
]

export default function AboutPage() {
  return (
    <div>
      <Section surface="mesh" className="py-14 md:py-20">
        <Container size="lg">
          <Badge variant="secondary" className="mb-4">
            Our Mission · আমার বাজার
          </Badge>
          <h1 className="type-display max-w-3xl">
            Making pre-owned buying feel safe, modern, and local.
          </h1>
          <p className="type-body mt-4 max-w-2xl text-base sm:text-lg">
            AmerBazar started with a simple idea: people shouldn&apos;t have to
            gamble with unverified social media posts just to buy a reliable
            used laptop, camera, or chair.
          </p>
        </Container>
      </Section>

      <Section>
        <Container size="lg">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="shadow-elevated overflow-hidden rounded-3xl border border-border/80 bg-card p-2">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash mission art */}
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80"
                  alt="Community members collaborating on AmerBazar"
                  className="size-full object-cover"
                />
              </div>
            </div>
            <div className="space-y-4">
              <p className="type-overline">Who we are</p>
              <h2 className="type-heading">
                Built for communities across Bangladesh
              </h2>
              <p className="type-body">
                From students upgrading laptops in Dhanmondi to photographers
                passing along mirrorless gear in Banani and families furnishing
                apartments in Chattogram and Sylhet, AmerBazar brings everyone
                into one moderated, easy-to-use marketplace.
              </p>
              <p className="type-body">
                Our three-role platform connects buyers, admin-approved sellers,
                and community moderators — backed by transparent ratings and
                clear order tracking.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <ButtonLink href="/listings" className="rounded-full px-6">
                  Browse Listings
                </ButtonLink>
                <ButtonLink
                  href="/become-a-seller"
                  variant="outline"
                  className="rounded-full px-6"
                >
                  Become a Seller
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Section surface="secondary">
        <Container size="lg">
          <SectionHeading
            align="center"
            overline="Our Values"
            title="What guides every decision"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((item) => (
              <div
                key={item.title}
                className="shadow-surface rounded-2xl border border-border/80 bg-card p-5"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-base font-semibold text-heading">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </div>
  )
}
