import type { Metadata } from "next"
import { XCircle } from "lucide-react"

import { Container, Section } from "@/components/layout/container"
import { ButtonLink } from "@/components/ui/button-link"
import { Card, CardContent } from "@/components/ui/card"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Payment Failed" }

export default async function CheckoutFailPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; tranId?: string; reason?: string }>
}) {
  const { orderId, tranId, reason } = await searchParams

  return (
    <Section className="py-14 md:py-20">
      <Container size="sm">
        <Card className="shadow-surface border-border/80">
          <CardContent className="flex flex-col items-center space-y-5 p-8 text-center sm:p-10">
            <span className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <XCircle className="size-9" aria-hidden="true" />
            </span>

            <div className="space-y-2">
              <h1 className="font-heading text-2xl font-bold text-heading">
                Payment failed
              </h1>
              <p className="text-sm text-muted-foreground">
                {reason
                  ? reason
                  : "SSLCommerz could not verify or complete your payment. Your card or account was not charged."}
              </p>
            </div>

            {tranId ? (
              <div className="w-full rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-xs">
                <p className="text-muted-foreground">Attempt reference</p>
                <p className="mt-0.5 font-mono font-semibold text-heading">
                  {tranId}
                </p>
              </div>
            ) : null}

            <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
              <ButtonLink
                href={
                  orderId
                    ? `/dashboard/user/orders/${encodeURIComponent(orderId)}`
                    : "/dashboard/user/orders"
                }
                className="rounded-full"
              >
                Retry Payment
              </ButtonLink>
              <ButtonLink
                href="/listings"
                variant="outline"
                className="rounded-full"
              >
                Browse Listings
              </ButtonLink>
            </div>
          </CardContent>
        </Card>
      </Container>
    </Section>
  )
}
