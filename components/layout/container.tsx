import type * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const containerVariants = cva("mx-auto w-full px-4 sm:px-6 lg:px-8", {
  variants: {
    size: {
      sm: "max-w-3xl",
      md: "max-w-5xl",
      lg: "max-w-6xl",
      xl: "max-w-7xl",
      full: "max-w-none",
    },
  },
  defaultVariants: {
    size: "lg",
  },
})

export function Container({
  className,
  size,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof containerVariants>) {
  return (
    <div
      data-slot="container"
      className={cn(containerVariants({ size }), className)}
      {...props}
    />
  )
}

export function Section({
  className,
  surface = "transparent",
  ...props
}: React.ComponentProps<"section"> & {
  surface?: "transparent" | "surface" | "muted" | "secondary" | "mesh"
}) {
  const surfaceClass = {
    transparent: "",
    surface: "bg-card border-y border-border/70",
    muted: "bg-muted/60 border-y border-border/70",
    secondary: "bg-secondary/45 border-y border-primary/10",
    mesh: "bg-hero-mesh border-b border-border/70",
  }[surface]

  return (
    <section
      data-slot="section"
      className={cn("py-12 md:py-16 lg:py-20", surfaceClass, className)}
      {...props}
    />
  )
}

export function SectionHeading({
  overline,
  title,
  description,
  actions,
  align = "left",
  className,
}: {
  overline?: string
  title: string
  description?: string
  actions?: React.ReactNode
  align?: "left" | "center"
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center"
          ? "mx-auto max-w-2xl items-center text-center"
          : "md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className={cn(align === "left" && "max-w-2xl")}>
        {overline ? <p className="type-overline">{overline}</p> : null}
        <h2 className={cn("type-heading", overline && "mt-1.5")}>{title}</h2>
        {description ? (
          <p className="type-body mt-2">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  )
}

export { containerVariants }
