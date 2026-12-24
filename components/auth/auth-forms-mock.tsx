"use client"

import * as React from "react"
import Link from "next/link"
import { LogIn, UserPlus } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/**
 * Pure UI mock forms for Login & Registration. Authentication logic is
 * intentionally NOT wired yet per the current phase instructions.
 */
export function LoginFormMock() {
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    toast.info(
      "Login UI preview only — Better Auth will be connected in the auth phase."
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField id="login-email" label="Email address" required>
        <Input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
        />
      </FormField>

      <FormField id="login-password" label="Password" required>
        <Input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
        />
      </FormField>

      <Button type="submit" size="lg" className="h-11 w-full rounded-full font-semibold">
        <LogIn className="size-4" aria-hidden="true" />
        Login
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        UI preview only — authentication logic will be enabled next.
      </p>
    </form>
  )
}

export function RegisterFormMock() {
  const [accountType, setAccountType] = React.useState<"user" | "seller">("user")
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    toast.info(
      `Registration UI preview (${accountType === "seller" ? "Seller — pending approval" : "Buyer"}) — auth logic will be connected next.`
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-sm font-medium text-heading">Account type</p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { key: "user", label: "Buyer", sub: "Browse & purchase" },
              { key: "seller", label: "Seller", sub: "Pending review" },
            ] as const
          ).map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setAccountType(option.key)}
              className={cn(
                "rounded-xl border p-3 text-left transition-colors",
                accountType === option.key
                  ? "border-primary bg-secondary/60"
                  : "border-border bg-background hover:border-primary/40"
              )}
            >
              <p className="text-sm font-semibold text-heading">
                {option.label}
              </p>
              <p className="text-xs text-muted-foreground">{option.sub}</p>
            </button>
          ))}
        </div>
      </div>

      {accountType === "seller" ? (
        <Badge variant="warning" className="w-full justify-start py-1.5">
          Seller accounts start as pending until approved by an admin.
        </Badge>
      ) : null}

      <FormField id="reg-name" label="Full name" required>
        <Input
          id="reg-name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your full name"
        />
      </FormField>

      <FormField id="reg-email" label="Email address" required>
        <Input
          id="reg-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
        />
      </FormField>

      <FormField
        id="reg-password"
        label="Password"
        required
        hint="At least 6 characters with 1 uppercase and 1 lowercase letter."
      >
        <Input
          id="reg-password"
          type="password"
          required
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Create a strong password"
        />
      </FormField>

      <Button type="submit" size="lg" className="h-11 w-full rounded-full font-semibold">
        <UserPlus className="size-4" aria-hidden="true" />
        Create Account
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        Want to apply later?{" "}
        <Link href="/become-a-seller" className="font-medium text-primary hover:underline">
          View Seller Onboarding
        </Link>
      </p>
    </form>
  )
}
