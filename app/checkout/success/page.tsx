import type { Metadata } from "next"

import { StripeSuccessClient } from "@/components/checkout/stripe-success-client"
import { Container, Section } from "@/components/layout/container"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Payment Successful" }

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; orderId?: string }>
}) {
  const { session_id: sessionId, orderId } = await searchParams
  await requireUser(
    sessionId
      ? `/checkout/success?session_id=${encodeURIComponent(sessionId)}${orderId ? `&orderId=${encodeURIComponent(orderId)}` : ""}`
      : "/checkout/success"
  )

  return (
    <Section className="py-14 md:py-20">
      <Container size="sm">
        <StripeSuccessClient sessionId={sessionId} orderId={orderId} />
      </Container>
    </Section>
  )
}
