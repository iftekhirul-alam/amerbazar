import type { Metadata } from "next"
import { Clock, Mail, MapPin, Phone } from "lucide-react"

import { ContactFormClient } from "@/components/forms/contact-form-client"
import { Container, Section } from "@/components/layout/container"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the AmerBazar community support team.",
}

const CONTACT_ITEMS = [
  {
    icon: MapPin,
    label: "Office",
    value: siteConfig.contact.address,
  },
  {
    icon: Phone,
    label: "Phone",
    value: siteConfig.contact.phone,
    href: siteConfig.contact.phoneHref,
  },
  {
    icon: Mail,
    label: "Email",
    value: siteConfig.contact.email,
    href: siteConfig.contact.emailHref,
  },
  {
    icon: Clock,
    label: "Support hours",
    value: "Sat – Thu, 9:00 AM – 8:00 PM BST",
  },
]

export default function ContactPage() {
  return (
    <div>
      <Section surface="mesh" className="py-12 md:py-16">
        <Container size="lg">
          <Badge variant="secondary" className="mb-3">
            Support &amp; Feedback
          </Badge>
          <h1 className="text-display">Contact AmerBazar</h1>
          <p className="text-body mt-3 max-w-2xl text-base">
            Questions about selling, buying safely, or reporting a listing? Our
            team is happy to help.
          </p>
        </Container>
      </Section>

      <Section>
        <Container size="lg">
          <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="space-y-4">
              {CONTACT_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="shadow-surface flex items-start gap-3.5 rounded-2xl border border-border/80 bg-card p-5"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                    <item.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {item.label}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="mt-0.5 block text-sm font-medium text-heading hover:text-primary"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm font-medium text-heading">
                        {item.value}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Send us a message</CardTitle>
              </CardHeader>
              <CardContent>
                <ContactFormClient />
              </CardContent>
            </Card>
          </div>
        </Container>
      </Section>
    </div>
  )
}
