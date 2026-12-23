import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { SignInForm } from "@/components/auth/sign-in-form"
import { ButtonLink } from "@/components/ui/button-link"
import { dashboardPathFor, safeNextPath } from "@/lib/roles"
import { getServerSession } from "@/lib/server-session"

export const metadata: Metadata = { title: "Sign In" }

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const params = await searchParams
  const next = first(params.next)
  const user = await getServerSession()

  if (user) {
    redirect(safeNextPath(next) ?? dashboardPathFor(user.role))
  }

  return (
    <div className="bg-hero-mesh px-4 py-16 md:py-24">
      <div className="animate-fade-up mx-auto w-full max-w-md">
        <span className="text-xs font-semibold tracking-wider text-primary uppercase">
          Welcome back
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight">
          Sign in to AmerBazar
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Sign in to manage your account and marketplace activity.
        </p>

        <div className="mt-7 rounded-2xl border bg-card p-6 shadow-md sm:p-7">
          <SignInForm next={next} />
        </div>

        <p className="mt-7 text-center text-sm text-muted-foreground">
          New here?{" "}
          <ButtonLink href="/sign-up" variant="link" className="h-auto p-0">
            Create an account
          </ButtonLink>
        </p>
      </div>
    </div>
  )
}
