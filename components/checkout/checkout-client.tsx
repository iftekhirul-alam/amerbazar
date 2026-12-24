"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react"
import { toast } from "sonner"

import { ConditionBadge } from "@/components/marketplace/status-badges"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { AuthUser } from "@/lib/auth-types"
import { dashboardApi } from "@/lib/dashboard-api"
import { formatMoney } from "@/lib/marketplace-api"
import type { CategoryRecord, ListingRecord } from "@/lib/marketplace-types"

export function CheckoutClient({
  listing,
  category,
  user,
}: {
  listing: ListingRecord
  category: CategoryRecord | null
  user: AuthUser
}) {
  const [fullName, setFullName] = React.useState(user.name ?? "")
  const [phone, setPhone] = React.useState(user.phone ?? "")
  const [street, setStreet] = React.useState(user.address ?? "")
  const [city, setCity] = React.useState("Dhaka")
  const [area, setArea] = React.useState("")
  const [postalCode, setPostalCode] = React.useState("")

  const [submitting, setSubmitting] = React.useState(false)
  const [createdOrderId, setCreatedOrderId] = React.useState<string | null>(
    null
  )
  const [paymentError, setPaymentError] = React.useState<string | null>(null)

  async function handleCheckout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPaymentError(null)
    setSubmitting(true)

    let orderId = createdOrderId
    try {
      // Never send amount, currency, or payment status — strictly server-derived.
      if (!orderId) {
        const order = await dashboardApi.placeOrder({
          listingId: listing.id,
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            street: street.trim(),
            city: city.trim(),
            ...(area.trim() ? { area: area.trim() } : {}),
            ...(postalCode.trim() ? { postalCode: postalCode.trim() } : {}),
          },
        })
        orderId = order.id
        setCreatedOrderId(order.id)
      }

      const { gatewayUrl } = await dashboardApi.initSslcommerz(orderId)
      window.location.assign(gatewayUrl)
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not start SSLCommerz checkout."
      setPaymentError(msg)
      toast.error(msg)
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Link
        href={`/listings/${listing.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to listing
      </Link>

      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter your shipping details and continue to SSLCommerz Sandbox to
          complete payment securely.
        </p>
      </div>

      {paymentError ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">Payment gateway could not start</p>
              <p className="mt-0.5 opacity-90">{paymentError}</p>
            </div>
          </div>
          {createdOrderId ? (
            <ButtonLink
              href={`/dashboard/user/orders/${createdOrderId}`}
              variant="outline"
              size="sm"
              className="shrink-0 rounded-full border-destructive/40 bg-background text-heading"
            >
              View Order
            </ButtonLink>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Shipping details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCheckout} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="ship-name" label="Full name" required>
                  <Input
                    id="ship-name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rafiqul Islam"
                    disabled={submitting || Boolean(createdOrderId)}
                  />
                </FormField>
                <FormField id="ship-phone" label="Phone number" required>
                  <Input
                    id="ship-phone"
                    required
                    type="tel"
                    minLength={7}
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    disabled={submitting || Boolean(createdOrderId)}
                  />
                </FormField>
              </div>

              <FormField id="ship-street" label="Street address" required>
                <Textarea
                  id="ship-street"
                  required
                  rows={2}
                  minLength={5}
                  maxLength={240}
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="House, road, sector, or flat number"
                  disabled={submitting || Boolean(createdOrderId)}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-3">
                <FormField id="ship-city" label="City" required>
                  <Input
                    id="ship-city"
                    required
                    minLength={2}
                    maxLength={60}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Dhaka"
                    disabled={submitting || Boolean(createdOrderId)}
                  />
                </FormField>
                <FormField id="ship-area" label="Area (optional)">
                  <Input
                    id="ship-area"
                    maxLength={60}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Dhanmondi"
                    disabled={submitting || Boolean(createdOrderId)}
                  />
                </FormField>
                <FormField id="ship-postal" label="Postal code">
                  <Input
                    id="ship-postal"
                    maxLength={12}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="1209"
                    disabled={submitting || Boolean(createdOrderId)}
                  />
                </FormField>
              </div>

              <div className="rounded-xl border border-primary/15 bg-secondary/40 p-3.5 text-xs text-secondary-foreground">
                <p className="flex items-center gap-1.5 font-semibold text-heading">
                  <Lock className="size-3.5 text-primary" />
                  SSLCommerz Sandbox Checkout
                </p>
                <p className="mt-1 leading-relaxed">
                  Your payable total is calculated and verified exclusively by
                  AmerBazar-Server. After payment, SSLCommerz redirects you back
                  here automatically.
                </p>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="h-11 w-full rounded-full font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Redirecting to SSLCommerz…
                  </>
                ) : (
                  <>
                    <CreditCard className="size-4" />
                    {createdOrderId
                      ? "Retry SSLCommerz Payment"
                      : "Pay with SSLCommerz"}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle>Order summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- dynamic listing image */}
              <img
                src={listing.images[0] ?? ""}
                alt={listing.title}
                className="size-20 shrink-0 rounded-xl bg-muted object-cover"
              />
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-semibold text-heading">
                  {listing.title}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <ConditionBadge condition={listing.condition} />
                  {category ? (
                    <span className="text-xs text-muted-foreground">
                      {category.name}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-border/70 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Item price</span>
                <span className="font-medium text-heading tabular-nums">
                  {formatMoney(listing.price, listing.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment gateway</span>
                <span className="font-medium text-heading">SSLCommerz</span>
              </div>
              <div className="flex justify-between border-t border-border/70 pt-3 text-base">
                <span className="font-semibold text-heading">Total</span>
                <span className="font-display font-extrabold text-primary tabular-nums">
                  {formatMoney(listing.price, listing.currency)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-border/70 bg-background p-3 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>
                Never share your card PIN or OTP outside the official SSLCommerz
                payment window.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
