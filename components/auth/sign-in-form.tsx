"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, LogIn } from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { primaryRole } from "@/lib/auth-types"
import { dashboardPathFor, safeNextPath } from "@/lib/roles"
import { AuthDivider, GoogleAuthButton } from "@/components/auth/google-auth-button"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"

function formatSignInError(err: { status?: number; message?: string; code?: string }) {
  if (err.status === 401 || /invalid email or password/i.test(err.message ?? "")) {
    return "Invalid email or password. Please check your credentials and try again."
  }
  if (err.status === 403) {
    return err.message ?? "Your request was blocked or your account is suspended."
  }
  if (err.status === 429) {
    return "Too many login attempts. Please wait a moment and try again."
  }
  return err.message ?? "Could not sign in. Please try again."
}

export function SignInForm({ next }: { next?: string }) {
  const router = useRouter()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    if (!email.trim() || !password) {
      const message = "Please enter both your email address and password."
      setError(message)
      toast.error(message)
      return
    }

    setPending(true)

    try {
      const { data, error: authError } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe: true,
      })

      if (authError) {
        const message = formatSignInError(authError)
        setError(message)
        toast.error(message)
        return
      }

      const explicitNext = safeNextPath(next)
      let target = explicitNext
      if (!target) {
        let signedInUser = data?.user as { role?: string | null } | undefined
        if (!signedInUser?.role) {
          const { data: sessionData } = await authClient.getSession()
          signedInUser = sessionData?.user as
            | { role?: string | null }
            | undefined
        }
        target = dashboardPathFor(primaryRole(signedInUser?.role))
      }

      setSuccess("Signed in successfully. Redirecting…")
      toast.success("Signed in successfully.")
      router.push(target)
      router.refresh()
    } catch {
      const message =
        "Could not reach AmerBazar-Server. Ensure it is running on port 8000."
      setError(message)
      toast.error(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {success ? (
        <p
          role="status"
          className="rounded-xl border border-success/30 bg-success/10 px-3.5 py-2.5 text-sm text-success"
        >
          {success}
        </p>
      ) : null}

      <FormField id="email" label="Email address" required>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          aria-invalid={error ? true : undefined}
        />
      </FormField>

      <FormField id="password" label="Password" required>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Your password"
        />
      </FormField>

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full rounded-full font-semibold"
        disabled={pending}
      >
        {pending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <LogIn className="size-4" aria-hidden="true" />
        )}
        {pending ? "Signing in…" : "Login"}
      </Button>

      <AuthDivider />
      <GoogleAuthButton callbackPath={safeNextPath(next) ?? "/dashboard"} />
    </form>
  )
}
