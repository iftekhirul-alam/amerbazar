import type { Metadata } from "next"
import { BadgeCheck, Clock, ShieldCheck, TrendingUp } from "lucide-react"

import { BecomeSellerFormClient } from "@/components/forms/become-seller-form-client"
import { Container, Section } from "@/components/layout/container"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Become a Seller",
  description:
    "Apply to become a verified seller on AmerBazar and start listing pre-owned goods.",
}

const BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Verified seller badge",
    description: "Stand out to buyers with an admin-approved profile.",
  },
  {
    icon: Clock,
    title: "Fast approval workflow",
    description: "Applications are reviewed directly from the admin panel.",
  },
  {
    icon: TrendingUp,
    title: "Built-in analytics",
    description: "Track views, orders, revenue, and buyer ratings in one hub.",
  },
  {
    icon: ShieldCheck,
    title: "Pending seller safeguard",
    description:
      "Listing creation unlocks automatically as soon as your account is approved.",
  },
]

export default function BecomeSellerPage() {
  return (
    <div>
      <Section surface="mesh" className="py-12 md:py-16">
        <Container size="lg">
          <Badge variant="accent" className="mb-3">
            Seller Onboarding
          </Badge>
          <h1 className="text-display max-w-3xl">
            Turn pre-owned items into trusted income.
          </h1>
          <p className="text-body mt-3 max-w-2xl text-base">
            Tell us a bit about what you sell. Preview application UI — backend
            submission and private document storage connect during the auth &amp;
            API integration phase.
          </p>
        </Container>
      </Section>

      <Section>
        <Container size="lg">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="space-y-4">
              {BENEFITS.map((item) => (
                <div
                  key={item.title}
                  className="shadow-surface flex items-start gap-3.5 rounded-2xl border border-border/80 bg-card p-5"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                    <item.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-heading">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Seller application</CardTitle>
                <CardDescription>
                  Complete the details below to preview the seller onboarding
                  workflow.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BecomeSellerFormClient />
              </CardContent>
            </Card>
          </div>
        </Container>
      </Section>
    </div>
  )
}
