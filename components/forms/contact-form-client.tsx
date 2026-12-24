"use client"

import * as React from "react"
import { CheckCircle2, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

export function ContactFormClient() {
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [topic, setTopic] = React.useState("general")
  const [message, setMessage] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      toast.error("Please fill in your name, email, and a short message.")
      return
    }
    setSubmitted(true)
    toast.success("Message received (UI preview).")
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-primary/20 bg-secondary/45 px-6 py-12 text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary/15 text-primary">
          <CheckCircle2 className="size-6" />
        </span>
        <h3 className="mt-4 font-heading text-lg font-semibold text-heading">
          Thanks for reaching out!
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          Our community support team will reply to{" "}
          <strong className="text-heading">{email}</strong> once contact form
          delivery is connected.
        </p>
        <Button
          variant="outline"
          className="mt-5 rounded-full"
          onClick={() => {
            setSubmitted(false)
            setName("")
            setEmail("")
            setMessage("")
          }}
        >
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="contact-name" label="Full name" required>
          <Input
            id="contact-name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your full name"
          />
        </FormField>
        <FormField id="contact-email" label="Email address" required>
          <Input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </FormField>
      </div>

      <FormField id="contact-topic" label="Topic">
        <Select
          id="contact-topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
        >
          <option value="general">General inquiry</option>
          <option value="seller">Seller approval question</option>
          <option value="order">Order or delivery help</option>
          <option value="report">Report a suspicious listing</option>
        </Select>
      </FormField>

      <FormField
        id="contact-message"
        label="Message"
        required
        hint="At least 10 characters."
      >
        <Textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="How can we help you?"
        />
      </FormField>

      <Button type="submit" size="lg" className="w-full rounded-full sm:w-auto sm:px-7">
        <Send className="size-4" aria-hidden="true" />
        Send Message
      </Button>
    </form>
  )
}
