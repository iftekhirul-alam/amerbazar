"use client"

import * as React from "react"
import { CheckCircle2, FileDown, Loader2, XCircle } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Card, CardContent } from "@/components/ui/card"
import { dashboardApi } from "@/lib/dashboard-api"

export function StripeSuccessClient({
  sessionId,
  orderId,
}: {
  sessionId?: string
  orderId?: string
}) {
  const [state, setState] = React.useState<{
    status: "verifying" | "verified" | "error"
    tranId?: string
    orderId?: string
    orderNumber?: string
    paymentId?: string
    error?: string
  }>({
    status: sessionId ? "verifying" : "error",
    orderId,
    error: sessionId ? undefined : "Missing Stripe Checkout session ID.",
  })
  const [downloading, setDownloading] = React.useState(false)

  React.useEffect(() => {
    if (!sessionId) return
    let active = true
    dashboardApi
      .verifyStripeSession({ sessionId, orderId })
      .then((res) => {
        if (!active) return
        setState({
          status: "verified",
          tranId: res.transactionId,
          orderId: res.orderId,
          orderNumber: res.payment?.orderNumber,
          paymentId: res.payment?.id,
        })
      })
      .catch((err) => {
        if (!active) return
        setState({
          status: "error",
          orderId,
          error:
            err instanceof Error
              ? err.message
              : "Could not verify your Stripe payment.",
        })
      })
    return () => {
      active = false
    }
  }, [sessionId, orderId])

  if (state.status === "verifying") {
    return (
      <Card className="shadow-surface border-border/80">
        <CardContent className="flex flex-col items-center space-y-4 p-8 text-center sm:p-10">
          <Loader2 className="size-10 animate-spin text-primary" />
          <div className="space-y-1">
            <h1 className="font-heading text-xl font-bold text-heading">
              Verifying payment with Stripe…
            </h1>
            <p className="text-sm text-muted-foreground">
              Please wait while we confirm your transaction server-side.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (state.status === "error") {
    return (
      <Card className="shadow-surface border-border/80">
        <CardContent className="flex flex-col items-center space-y-5 p-8 text-center sm:p-10">
          <span className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <XCircle className="size-9" aria-hidden="true" />
          </span>
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-bold text-heading">
              Verification incomplete
            </h1>
            <p className="text-sm text-muted-foreground">{state.error}</p>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
            <ButtonLink
              href={
                state.orderId
                  ? `/dashboard/user/orders/${encodeURIComponent(state.orderId)}`
                  : "/dashboard/user/orders"
              }
              className="rounded-full"
            >
              View Order & Retry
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
    )
  }

  return (
    <Card className="shadow-surface border-border/80">
      <CardContent className="flex flex-col items-center space-y-5 p-8 text-center sm:p-10">
        <span className="flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
          <CheckCircle2 className="size-9" aria-hidden="true" />
        </span>

        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-bold text-heading">
            Payment verified
          </h1>
          <p className="text-sm text-muted-foreground">
            Your Stripe payment has been confirmed server-side and your order is
            now ready for fulfillment.
          </p>
        </div>

        {state.tranId ? (
          <div className="w-full rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-xs">
            <p className="text-muted-foreground">Transaction ID</p>
            <p className="mt-0.5 font-mono font-semibold text-heading">
              {state.tranId}
            </p>
          </div>
        ) : null}

        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center">
          <ButtonLink
            href={
              state.orderId
                ? `/dashboard/user/orders/${encodeURIComponent(state.orderId)}`
                : "/dashboard/user/orders"
            }
            className="rounded-full"
          >
            View Order Details
          </ButtonLink>
          {state.paymentId ? (
            <Button
              type="button"
              variant="secondary"
              disabled={downloading}
              onClick={() => {
                setDownloading(true)
                dashboardApi
                  .downloadPaymentReceipt(state.paymentId!, state.orderNumber)
                  .then(() => toast.success("PDF receipt downloaded."))
                  .catch((err) =>
                    toast.error(
                      err instanceof Error
                        ? err.message
                        : "Could not download receipt."
                    )
                  )
                  .finally(() => setDownloading(false))
              }}
              className="rounded-full"
            >
              <FileDown className="size-4" />
              Download Receipt
            </Button>
          ) : null}
          <ButtonLink
            href="/dashboard/user/payments"
            variant="outline"
            className="rounded-full"
          >
            Payment History
          </ButtonLink>
        </div>
      </CardContent>
    </Card>
  )
}
