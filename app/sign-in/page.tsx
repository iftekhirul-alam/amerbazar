import type { Metadata } from "next"

import { LoginFormMock } from "@/components/auth/auth-forms-mock"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = { title: "Login" }

export default function SignInPage() {
  return (
    <div className="bg-hero-mesh px-4 py-16 md:py-24">
      <div className="animate-fade-up mx-auto w-full max-w-md">
        <p className="text-overline">Welcome back</p>
        <h1 className="text-heading mt-1.5 sm:text-3xl">Login to AmerBazar</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Access your orders, saved wishlist, and seller or buyer dashboard.
        </p>

        <div className="shadow-elevated mt-7 rounded-2xl border border-border/80 bg-card p-6 sm:p-7">
          <LoginFormMock />
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to AmerBazar?{" "}
          <ButtonLink href="/sign-up" variant="link" className="h-auto p-0">
            Create an account
          </ButtonLink>
        </p>
      </div>
    </div>
  )
}
