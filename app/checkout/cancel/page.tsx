import type { Metadata } from "next"
import { Ban } from "lucide-react"

import { Container, Section } from "@/components/layout/container"
import { ButtonLink } from "@/components/ui/button-link"
import { Card, CardContent } from "@/components/ui/card"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Payment Cancelled" }

export default async function CheckoutCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; tranId?: string }>
}) {
  const { orderId, tranId } = await searchParams

  return (
    <Section className="py-14 md:py-20">
      <Container size="sm">
        <Card className="shadow-surface border-border/80">
          <CardContent className="flex flex-col items-center space-y-5 p-8 text-center sm:p-10">
            <span className="flex size-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Ban className="size-9" aria-hidden="true" />
            </span>

            <div className="space-y-2">
              <h1 className="font-heading text-2xl font-bold text-heading">
                Payment cancelled
              </h1>
              <p className="text-sm text-muted-foreground">
                You cancelled the Stripe Checkout session before completing
                payment. You can retry payment from your order page anytime
                before the reservation expires.
              </p>
            </div>

            {tranId ? (
              <div className="w-full rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-xs">
                <p className="text-muted-foreground">Cancelled reference</p>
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
                Return to Order & Pay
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
