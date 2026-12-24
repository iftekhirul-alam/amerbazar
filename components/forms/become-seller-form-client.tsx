"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  BadgeCheck,
  Clock,
  Loader2,
  LogIn,
  ShieldAlert,
  Store,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { useAuth } from "@/components/auth/use-auth"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Checkbox } from "@/components/ui/checkbox"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { extractApiError, type ApiErrorPayload } from "@/lib/api"
import { apiFetch } from "@/lib/api-client"
import { authClient } from "@/lib/auth-client"
import { formatDate } from "@/lib/format"

type SellerApplicationRecord = {
  id: string
  businessName: string
  businessDescription: string
  status: "pending" | "approved" | "rejected"
  rejectionReason?: string
  createdAt: string
  reviewedAt?: string | null
}

/**
 * Live Seller Application interface wired to `amerbazar-server`:
 * - `GET /api/seller-applications/me`
 * - `POST /api/seller-applications`
 */
export function BecomeSellerFormClient() {
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const { refetch } = authClient.useSession()

  const [applications, setApplications] = React.useState<
    SellerApplicationRecord[]
  >([])
  const [loadingApps, setLoadingApps] = React.useState(false)
  const [businessName, setBusinessName] = React.useState("")
  const [businessDescription, setBusinessDescription] = React.useState("")
  const [agreed, setAgreed] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const fetchApplications = React.useCallback(async () => {
    const response = await apiFetch("/api/seller-applications/me")
    if (!response.ok) return [] as SellerApplicationRecord[]
    const payload = (await response.json().catch(() => null)) as {
      data?: SellerApplicationRecord[]
    } | null
    return payload?.data ?? []
  }, [])

  const loadApplications = React.useCallback(async () => {
    setLoadingApps(true)
    try {
      setApplications(await fetchApplications())
    } catch {
      // Handled gracefully when API is offline.
    } finally {
      setLoadingApps(false)
    }
  }, [fetchApplications])

  React.useEffect(() => {
    if (!user) return
    let active = true
    fetchApplications()
      .then((items) => {
        if (active) setApplications(items)
      })
      .catch(() => {
        // Handled gracefully when API is offline.
      })
      .finally(() => {
        if (active) setLoadingApps(false)
      })
    return () => {
      active = false
    }
  }, [fetchApplications, user])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (businessName.trim().length < 2) {
      const message = "Business name must be at least 2 characters."
      setError(message)
      toast.error(message)
      return
    }
    if (businessDescription.trim().length < 10) {
      const message = "Please describe what you sell (at least 10 characters)."
      setError(message)
      toast.error(message)
      return
    }
    if (!agreed) {
      const message = "Please agree to the AmerBazar seller guidelines."
      setError(message)
      toast.error(message)
      return
    }

    setSubmitting(true)
    try {
      const response = await apiFetch("/api/seller-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
        }),
      })

      const payload = (await response.json().catch(() => null)) as
        | { data?: SellerApplicationRecord }
        | ApiErrorPayload

      if (!response.ok) {
        const parsed = extractApiError(
          payload as ApiErrorPayload,
          "Could not submit seller application."
        )
        setError(parsed.message)
        toast.error(parsed.message)
        return
      }

      toast.success("Seller application submitted! Awaiting admin review.")
      setBusinessName("")
      setBusinessDescription("")
      setAgreed(false)
      await Promise.all([loadApplications(), refetch()])
      router.refresh()
    } catch {
      const message =
        "Could not reach AmerBazar-Server. Ensure it is running on port 8000."
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-primary" />
        Checking your account session…
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-muted/35 px-6 py-12 text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
          <LogIn className="size-5" aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-heading text-lg font-semibold text-heading">
          Sign in to apply as a seller
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          You need an AmerBazar account so our admin team can review and link
          your seller approval status.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <ButtonLink
            href="/sign-in?next=%2Fbecome-a-seller"
            className="rounded-full px-6"
          >
            Login
          </ButtonLink>
          <ButtonLink
            href="/sign-up"
            variant="outline"
            className="rounded-full px-6"
          >
            Create Account
          </ButtonLink>
        </div>
      </div>
    )
  }

  if (user.role === "admin") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-muted/40 p-5 text-sm">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-primary" />
        <div>
          <p className="font-semibold text-heading">Admin account detected</p>
          <p className="mt-1 text-muted-foreground">
            Administrators manage and approve seller applications rather than
            submitting one.
          </p>
        </div>
      </div>
    )
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-success/30 bg-success/10 px-6 py-12 text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-success/15 text-success">
          <BadgeCheck className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-heading text-lg font-semibold text-heading">
          You are an approved seller!
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          Your account is verified and ready to create and manage pre-owned
          listings on AmerBazar.
        </p>
        <ButtonLink href="/dashboard" className="mt-6 rounded-full px-6">
          Go to Dashboard
        </ButtonLink>
      </div>
    )
  }

  const latest = applications[0]
  const hasPending =
    user.sellerStatus === "pending" || latest?.status === "pending"

  return (
    <div className="space-y-6">
      {hasPending ? (
        <div className="rounded-2xl border border-highlight/35 bg-accent/50 p-5">
          <div className="flex items-center gap-2">
            <Clock className="size-5 text-highlight" aria-hidden="true" />
            <Badge variant="warning">Pending Admin Review</Badge>
          </div>
          <h3 className="mt-3 font-heading text-base font-semibold text-heading">
            Your seller application is under review
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            While your application is pending, you can browse and buy items
            normally. Listing creation unlocks automatically once an admin
            approves your account.
          </p>
          {latest ? (
            <div className="mt-4 rounded-xl border border-border/70 bg-card p-3.5 text-xs">
              <p className="font-semibold text-heading">
                {latest.businessName}
              </p>
              <p className="mt-1 text-muted-foreground">
                {latest.businessDescription}
              </p>
              <p className="mt-2 text-muted-foreground">
                Submitted {formatDate(latest.createdAt)}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {!hasPending && latest?.status === "rejected" ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm">
          <div className="flex items-center gap-2 font-semibold text-destructive">
            <XCircle className="size-4" aria-hidden="true" />
            Previous application rejected
          </div>
          <p className="mt-1 text-muted-foreground">
            {latest.rejectionReason ||
              "Your previous application was declined. You may update your details and apply again below."}
          </p>
        </div>
      ) : null}

      {!hasPending ? (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}

          <FormField
            id="seller-biz"
            label="Shop / Business name"
            required
            hint="Shown on your approved seller profile."
          >
            <Input
              id="seller-biz"
              required
              minLength={2}
              maxLength={100}
              disabled={submitting}
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              placeholder="e.g. Banani Camera Hub"
            />
          </FormField>

          <FormField
            id="seller-desc"
            label="What do you plan to sell?"
            required
            hint="Minimum 10 characters."
          >
            <Textarea
              id="seller-desc"
              rows={4}
              required
              minLength={10}
              maxLength={1000}
              disabled={submitting}
              value={businessDescription}
              onChange={(event) => setBusinessDescription(event.target.value)}
              placeholder="Describe the categories, condition quality, and pickup/delivery options you offer…"
            />
          </FormField>

          <div className="flex items-start gap-2.5 pt-1">
            <Checkbox
              id="seller-terms"
              checked={agreed}
              disabled={submitting}
              onCheckedChange={(checked) => setAgreed(checked === true)}
            />
            <Label
              htmlFor="seller-terms"
              className="leading-relaxed font-normal text-muted-foreground"
            >
              I agree to follow AmerBazar&apos;s honesty, condition grading, and
              safe-trading guidelines.
            </Label>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full rounded-full sm:w-auto sm:px-7"
          >
            {submitting ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Store className="size-4" aria-hidden="true" />
            )}
            {submitting ? "Submitting…" : "Submit Application"}
          </Button>
        </form>
      ) : null}

      {loadingApps ? (
        <p className="text-xs text-muted-foreground">
          Refreshing application status…
        </p>
      ) : null}
    </div>
  )
}
