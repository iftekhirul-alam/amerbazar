import type * as React from "react"
import { PackageOpen } from "lucide-react"

import { cn } from "@/lib/utils"

export function EmptyState({
  icon,
  title,
  description,
  actions,
  compact = false,
  className,
}: {
  icon?: React.ReactNode
  title: string
  description: string
  actions?: React.ReactNode
  compact?: boolean
  className?: string
}) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/70 text-center",
        compact ? "px-5 py-10" : "px-6 py-16",
        className
      )}
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
        {icon ?? <PackageOpen className="size-6" aria-hidden="true" />}
      </div>
      <h3 className="mt-4 font-heading text-lg font-semibold tracking-tight text-heading">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {actions ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {actions}
        </div>
      ) : null}
    </div>
  )
}
