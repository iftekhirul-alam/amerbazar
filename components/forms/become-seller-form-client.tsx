"use client"

import * as React from "react"
import { CheckCircle2, Store } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function BecomeSellerFormClient() {
  const [businessName, setBusinessName] = React.useState("")
  const [businessDescription, setBusinessDescription] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [agreed, setAgreed] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (
      businessName.trim().length < 2 ||
      businessDescription.trim().length < 10
    ) {
      toast.error(
        "Please enter a business name and at least 10 characters describing what you sell."
      )
      return
    }
    if (!agreed) {
      toast.error("Please agree to the AmerBazar seller guidelines.")
      return
    }
    setSubmitted(true)
    toast.success("Seller application submitted (UI preview).")
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-primary/20 bg-secondary/45 px-6 py-12 text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary/15 text-primary">
          <CheckCircle2 className="size-6" />
        </span>
        <h3 className="mt-4 font-heading text-lg font-semibold text-heading">
          Application preview submitted
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          Once connected to AmerBazar-Server, applications for{" "}
          <strong className="text-heading">{businessName}</strong> enter admin
          review before listing permissions are unlocked.
        </p>
        <Button
          variant="outline"
          className="mt-5 rounded-full"
          onClick={() => {
            setSubmitted(false)
            setBusinessName("")
            setBusinessDescription("")
            setPhone("")
            setLocation("")
            setAgreed(false)
          }}
        >
          Reset preview form
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField
        id="seller-biz"
        label="Shop / Business name"
        required
        hint="Shown on your approved seller profile."
      >
        <Input
          id="seller-biz"
          required
          value={businessName}
          onChange={(event) => setBusinessName(event.target.value)}
          placeholder="e.g. Banani Camera Hub"
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="seller-phone" label="Phone number" required>
          <Input
            id="seller-phone"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+880 17XX-XXXXXX"
          />
        </FormField>
        <FormField id="seller-city" label="Primary city" required>
          <Input
            id="seller-city"
            required
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Dhaka"
          />
        </FormField>
      </div>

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
          value={businessDescription}
          onChange={(event) => setBusinessDescription(event.target.value)}
          placeholder="Describe the categories, condition quality, and pickup/delivery options you offer…"
        />
      </FormField>

      <div className="flex items-start gap-2.5 pt-1">
        <Checkbox
          id="seller-terms"
          checked={agreed}
          onCheckedChange={(checked) => setAgreed(checked === true)}
        />
        <Label
          htmlFor="seller-terms"
          className="leading-relaxed font-normal text-muted-foreground"
        >
          I agree to follow AmerBazar&apos;s honesty, condition grading, and
          safe-trading guidelines. (NID/document upload will connect in the
          private storage phase.)
        </Label>
      </div>

      <Button type="submit" size="lg" className="w-full rounded-full sm:w-auto sm:px-7">
        <Store className="size-4" aria-hidden="true" />
        Submit Application (Preview)
      </Button>
    </form>
  )
}
