"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileDown,
  Loader2,
  MapPin,
  MessageSquare,
  Star,
  Truck,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/dashboard-widgets"
import { PageLoadingState } from "@/components/feedback/loading-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { UserRole } from "@/lib/auth-types"
import {
  dashboardApi,
  type OrderRecord,
  type PaymentRecord,
} from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"
import { formatMoney } from "@/lib/marketplace-api"
import { messagesApi } from "@/lib/messages-api"

export function OrderDetailClient({
  orderId,
  viewerId,
  viewerRole,
  backHref,
}: {
  orderId: string
  viewerId: string
  viewerRole: UserRole
  backHref: string
}) {
  const router = useRouter()
  const [order, setOrder] = React.useState<OrderRecord | null>(null)
  const [payment, setPayment] = React.useState<PaymentRecord | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Review form state
  const [rating, setRating] = React.useState(5)
  const [reviewTitle, setReviewTitle] = React.useState("")
  const [comment, setComment] = React.useState("")
  const [reviewSubmitted, setReviewSubmitted] = React.useState(false)

  const load = React.useCallback(async () => {
    const [o, p] = await Promise.all([
      dashboardApi.getOrderById(orderId),
      dashboardApi.getPaymentByOrder(orderId).catch(() => null),
    ])
    setOrder(o)
    setPayment(p)
  }, [orderId])

  React.useEffect(() => {
    let active = true
    Promise.all([
      dashboardApi.getOrderById(orderId),
      dashboardApi.getPaymentByOrder(orderId).catch(() => null),
    ])
      .then(([o, p]) => {
        if (!active) return
        setOrder(o)
        setPayment(p)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof Error ? err.message : "Could not load order.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [orderId])

  async function runAction(label: string, fn: () => Promise<unknown>) {
    setBusy(true)
    try {
      await fn()
      await load()
      toast.success(label)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.")
    } finally {
      setBusy(false)
    }
  }

  async function handleReviewSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!order) return
    if (comment.trim().length < 5) {
      toast.error("Please write at least 5 characters for your review.")
      return
    }
    setBusy(true)
    try {
      await dashboardApi.submitReview({
        orderId: order.id,
        rating,
        title: reviewTitle.trim() || undefined,
        comment: comment.trim(),
      })
      setReviewSubmitted(true)
      toast.success("Review submitted — thank you!")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit review."
      )
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <PageLoadingState title="Loading order details…" />
  }

  if (error || !order) {
    return (
      <div className="space-y-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to orders
        </Link>
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error ?? "Order not found."}
        </p>
      </div>
    )
  }

  const isBuyer = order.buyerId === viewerId
  const isSeller = order.sellerId === viewerId
  const isAdmin = viewerRole === "admin"

  const canPay =
    (isBuyer || isAdmin) &&
    order.status !== "cancelled" &&
    order.status !== "refunded" &&
    order.paymentStatus !== "paid" &&
    order.paymentStatus !== "refunded"
  const canShip =
    (isSeller || isAdmin) &&
    order.status === "confirmed" &&
    order.paymentStatus === "paid"
  const canDeliver = (isBuyer || isAdmin) && order.status === "shipped"
  const canCancel =
    (isBuyer || isAdmin) &&
    order.status === "pending" &&
    order.paymentStatus === "unpaid"
  const canReview = isBuyer && order.status === "delivered" && !reviewSubmitted

  async function handleMessagePeer() {
    if (!order) return
    setBusy(true)
    try {
      const convo = await messagesApi.startConversation({
        listingId: order.listingId,
        orderId: order.id,
      })
      router.push(`/dashboard/messages?conversation=${encodeURIComponent(convo.id)}`)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not open conversation."
      )
    } finally {
      setBusy(false)
    }
  }

  async function handleDownloadReceipt() {
    if (!payment || !order) return
    setBusy(true)
    try {
      await dashboardApi.downloadPaymentReceipt(payment.id, order.orderNumber)
      toast.success("PDF receipt downloaded.")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not download receipt."
      )
    } finally {
      setBusy(false)
    }
  }

  async function handlePayWithStripe() {
    if (!order) return
    setBusy(true)
    try {
      const { checkoutUrl } = await dashboardApi.initStripeCheckout(order.id)
      window.location.assign(checkoutUrl)
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not initialize Stripe Checkout."
      )
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to orders
        </Link>
        <div className="flex items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-base text-primary">
                  {order.orderNumber}
                </span>
                <span className="font-display text-xl font-bold text-heading tabular-nums">
                  {formatMoney(order.amount, order.currency)}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- dynamic listing snapshot image */}
                <img
                  src={order.listingSnapshot.image}
                  alt={order.listingSnapshot.title}
                  className="size-20 shrink-0 rounded-xl bg-muted object-cover"
                />
                <div>
                  <p className="font-semibold text-heading">
                    {order.listingSnapshot.title}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground capitalize">
                    Condition: {order.listingSnapshot.condition.replace("-", " ")}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Placed {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>

              {(canPay || canShip || canDeliver || canCancel) ? (
                <div className="flex flex-wrap gap-2 border-t border-border/70 pt-4">
                  {canPay ? (
                    <Button
                      disabled={busy}
                      onClick={() => void handlePayWithStripe()}
                      className="rounded-full"
                    >
                      {busy ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <CreditCard className="size-4" />
                      )}
                      {order.paymentStatus === "failed"
                        ? "Retry Payment (Stripe)"
                        : "Pay with Stripe"}
                    </Button>
                  ) : null}
                  {canShip ? (
                    <Button
                      disabled={busy}
                      onClick={() =>
                        void runAction("Order marked as shipped.", () =>
                          dashboardApi.shipOrder(order.id)
                        )
                      }
                      className="rounded-full"
                    >
                      <Truck className="size-4" />
                      Mark Shipped
                    </Button>
                  ) : null}
                  {canDeliver ? (
                    <Button
                      disabled={busy}
                      onClick={() =>
                        void runAction("Delivery confirmed!", () =>
                          dashboardApi.deliverOrder(order.id)
                        )
                      }
                      className="rounded-full"
                    >
                      <CheckCircle2 className="size-4" />
                      Confirm Delivery
                    </Button>
                  ) : null}
                  {canCancel ? (
                    <Button
                      variant="destructive"
                      disabled={busy}
                      onClick={() =>
                        void runAction("Order cancelled.", () =>
                          dashboardApi.cancelOrder(order.id)
                        )
                      }
                      className="rounded-full"
                    >
                      <XCircle className="size-4" />
                      Cancel Order
                    </Button>
                  ) : null}
                  {(isBuyer || isSeller) ? (
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => void handleMessagePeer()}
                      className="rounded-full"
                    >
                      <MessageSquare className="size-4" />
                      Message {isBuyer ? "Seller" : "Buyer"}
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Order timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4">
                {order.timeline.map((entry, idx) => (
                  <li key={`${entry.status}-${idx}`} className="flex gap-3">
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" />
                    <div>
                      <p className="text-sm font-semibold text-heading capitalize">
                        {entry.status}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(entry.at)}
                        {entry.note ? ` · ${entry.note}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          {/* Review submission for delivered buyer order */}
          {canReview ? (
            <Card>
              <CardHeader>
                <CardTitle>Leave a review</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-heading">Rating</p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          aria-label={`Rate ${value} out of 5`}
                          className="rounded-lg p-1.5 hover:bg-muted"
                        >
                          <Star
                            className={
                              value <= rating
                                ? "size-5 fill-highlight text-highlight"
                                : "size-5 text-muted-foreground"
                            }
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <FormField id="rev-title" label="Title (optional)">
                    <Input
                      id="rev-title"
                      maxLength={80}
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Short summary"
                    />
                  </FormField>
                  <FormField id="rev-comment" label="Comment" required>
                    <Textarea
                      id="rev-comment"
                      rows={3}
                      required
                      minLength={5}
                      maxLength={1000}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience with the item and seller…"
                    />
                  </FormField>
                  <Button type="submit" disabled={busy} className="rounded-full">
                    {busy ? <Loader2 className="animate-spin" /> : null}
                    Submit Review
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="size-4 text-primary" />
                Shipping address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              <p className="font-semibold text-heading">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.street}</p>
              <p>
                {order.shippingAddress.area
                  ? `${order.shippingAddress.area}, `
                  : ""}
                {order.shippingAddress.city}
                {order.shippingAddress.postalCode
                  ? ` ${order.shippingAddress.postalCode}`
                  : ""}
              </p>
              <p>{order.shippingAddress.phone}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="size-4 text-primary" />
                Payment record
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {payment ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction</span>
                    <span className="font-mono text-xs font-medium text-heading">
                      {payment.transactionId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Method</span>
                    <span className="font-medium uppercase text-heading">
                      {payment.method}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <PaymentStatusBadge
                      status={
                        payment.status === "pending" ? "unpaid" : payment.status
                      }
                    />
                  </div>
                  {payment.stripeSessionId ? (
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">Session ID</span>
                      <span className="truncate font-mono text-xs text-heading">
                        {payment.stripeSessionId}
                      </span>
                    </div>
                  ) : null}
                  {payment.stripePaymentIntentId ? (
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">Payment Intent</span>
                      <span className="truncate font-mono text-xs text-heading">
                        {payment.stripePaymentIntentId}
                      </span>
                    </div>
                  ) : null}
                  {payment.refundRefId ? (
                    <div className="rounded-lg border border-border/70 bg-muted/40 p-2.5 text-xs">
                      <p className="font-semibold text-heading">
                        Refund Ref: {payment.refundRefId}
                      </p>
                      {payment.refundReason ? (
                        <p className="mt-0.5 text-muted-foreground">
                          {payment.refundReason}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                  {(payment.status === "paid" || payment.status === "refunded") ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleDownloadReceipt()}
                      className="mt-2 w-full rounded-full"
                    >
                      <FileDown className="size-4" />
                      Download PDF Receipt
                    </Button>
                  ) : null}
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No payment record initiated for this order yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
