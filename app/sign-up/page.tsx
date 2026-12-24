import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { SignUpForm } from "@/components/auth/sign-up-form"
import { ButtonLink } from "@/components/ui/button-link"
import { dashboardPathFor } from "@/lib/roles"
import { getServerSession } from "@/lib/server-session"

export const metadata: Metadata = { title: "Register" }

export default async function SignUpPage() {
  const user = await getServerSession()

  if (user) {
    redirect(dashboardPathFor(user.role))
  }

  return (
    <div className="bg-hero-mesh px-4 py-16 md:py-24">
      <div className="animate-fade-up mx-auto w-full max-w-md">
        <p className="text-overline">Join AmerBazar</p>
        <h1 className="text-heading mt-1.5 sm:text-3xl">Create your account</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Register as a Buyer to discover deals, or as a Seller to submit your
          store for admin approval.
        </p>

        <div className="shadow-elevated mt-7 rounded-2xl border border-border/80 bg-card p-6 sm:p-7">
          <SignUpForm />
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <ButtonLink href="/sign-in" variant="link" className="h-auto p-0">
            Login
          </ButtonLink>
        </p>
      </div>
    </div>
  )
}
