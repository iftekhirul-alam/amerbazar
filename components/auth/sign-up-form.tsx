"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, Store, User, UserPlus } from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import {
  PASSWORD_HINT,
  PASSWORD_MIN_LENGTH,
  validatePassword,
} from "@/lib/password"
import { dashboardPathFor } from "@/lib/roles"
import { cn } from "@/lib/utils"
import {
  AuthDivider,
  GoogleAuthButton,
} from "@/components/auth/google-auth-button"
import { ImageInput } from "@/components/images/image-input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type SignupRole = "user" | "seller"

const ROLE_OPTIONS: {
  value: SignupRole
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  {
    value: "user",
    title: "Buyer",
    description: "Browse listings and buy pre-owned goods",
    icon: User,
  },
  {
    value: "seller",
    title: "Seller",
    description: "Apply to sell (pending admin approval)",
    icon: Store,
  },
]

function formatSignUpError(err: { status?: number; message?: string }) {
  if (err.status === 422 || /already exists|already registered/i.test(err.message ?? "")) {
    return err.message ?? "An account with this email already exists."
  }
  if (err.status === 403) {
    return err.message ?? "Registration request was blocked by server security rules."
  }
  return err.message ?? "Could not create your account. Please try again."
}

export function SignUpForm() {
  const router = useRouter()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState<SignupRole>("user")
  const [businessName, setBusinessName] = React.useState("")
  const [businessDescription, setBusinessDescription] = React.useState("")
  const [images, setImages] = React.useState<string[]>([])
  const [password, setPassword] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    if (name.trim().length < 2) {
      const message = "Please enter your full name (at least 2 characters)."
      setError(message)
      toast.error(message)
      return
    }

    const passwordError = validatePassword(password)
    if (passwordError) {
      setError(passwordError)
      toast.error(passwordError)
      return
    }

    if (password !== confirm) {
      const message = "Passwords do not match."
      setError(message)
      toast.error(message)
      return
    }

    setPending(true)

    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        ...(images[0] ? { image: images[0] } : {}),
        role,
        ...(role === "seller" && businessName.trim()
          ? { businessName: businessName.trim() }
          : {}),
        ...(role === "seller" && businessDescription.trim()
          ? { businessDescription: businessDescription.trim() }
          : {}),
      } as Parameters<typeof authClient.signUp.email>[0] & {
        role: SignupRole
        businessName?: string
        businessDescription?: string
      }

      const { error: authError } = await authClient.signUp.email(payload)

      if (authError) {
        const message = formatSignUpError(authError)
        setError(message)
        toast.error(message)
        return
      }

      const destination =
        role === "seller" ? "/become-a-seller" : dashboardPathFor(role)

      setSuccess(
        role === "seller"
          ? "Seller account created! Redirecting to your application status…"
          : "Account created successfully! Redirecting to your dashboard…"
      )
      toast.success(
        role === "seller"
          ? "Account created! Your seller application is pending admin review."
          : "Account created! Welcome to AmerBazar."
      )
      router.push(destination)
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

      <div className="space-y-2">
        <Label>Account role</Label>
        <div
          role="radiogroup"
          aria-label="Account role"
          className="grid grid-cols-2 gap-3"
        >
          {ROLE_OPTIONS.map((option) => {
            const selected = role === option.value
            const Icon = option.icon
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={pending}
                onClick={() => setRole(option.value)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors",
                  selected
                    ? "border-primary bg-secondary/55 text-foreground ring-1 ring-primary"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-1.5 text-sm font-semibold text-heading">
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  {option.title}
                </span>
                <span className="text-xs leading-snug">
                  {option.description}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {role === "seller" ? (
        <div className="space-y-3 rounded-xl border border-highlight/30 bg-accent/40 p-4">
          <Badge variant="warning">Pending approval required to list items</Badge>
          <FormField
            id="businessName"
            label="Shop / Business name (optional)"
            hint="Defaults to your full name if left blank."
          >
            <Input
              id="businessName"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              placeholder="e.g. Banani Camera Hub"
            />
          </FormField>
          <FormField
            id="businessDescription"
            label="What do you sell? (optional)"
          >
            <Textarea
              id="businessDescription"
              rows={2}
              value={businessDescription}
              onChange={(event) => setBusinessDescription(event.target.value)}
              placeholder="Briefly describe your pre-owned items…"
            />
          </FormField>
        </div>
      ) : null}

      <FormField id="name" label="Full name" required>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your full name"
        />
      </FormField>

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
        />
      </FormField>

      <FormField id="password" label="Password" required hint={PASSWORD_HINT}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN_LENGTH}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={PASSWORD_HINT}
        />
      </FormField>

      <FormField id="confirm" label="Confirm password" required>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          placeholder="Repeat your password"
        />
      </FormField>

      <ImageInput
        id="signup-avatar"
        label="Profile image (optional)"
        description="Optional — paste an https:// image URL or skip and add one later."
        value={images}
        onChange={setImages}
        allowUpload={false}
        disabled={pending}
      />

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full rounded-full font-semibold"
        disabled={pending}
      >
        {pending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <UserPlus className="size-4" aria-hidden="true" />
        )}
        {pending ? "Creating account…" : "Create account"}
      </Button>

      <AuthDivider />
      <GoogleAuthButton label="Sign up with Google" callbackPath="/dashboard" />
    </form>
  )
}
