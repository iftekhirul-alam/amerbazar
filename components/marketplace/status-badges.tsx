import { Badge } from "@/components/ui/badge"

export type ListingCondition = "new" | "like-new" | "used" | "refurbished"
export type ListingStatus = "pending" | "active" | "rejected" | "sold"

const CONDITION_CONFIG: Record<
  ListingCondition,
  { label: string; variant: "default" | "secondary" | "warning" | "muted" }
> = {
  new: { label: "Brand New", variant: "default" },
  "like-new": { label: "Like New", variant: "secondary" },
  refurbished: { label: "Refurbished", variant: "warning" },
  used: { label: "Used", variant: "muted" },
}

const STATUS_CONFIG: Record<
  ListingStatus,
  { label: string; variant: "success" | "warning" | "destructive" | "muted" }
> = {
  active: { label: "Active", variant: "success" },
  pending: { label: "Pending Review", variant: "warning" },
  rejected: { label: "Rejected", variant: "destructive" },
  sold: { label: "Sold", variant: "muted" },
}

export function ConditionBadge({
  condition,
  className,
}: {
  condition: ListingCondition
  className?: string
}) {
  const cfg = CONDITION_CONFIG[condition]
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  )
}

export function ListingStatusBadge({
  status,
  className,
}: {
  status: ListingStatus
  className?: string
}) {
  const cfg = STATUS_CONFIG[status]
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  )
}
