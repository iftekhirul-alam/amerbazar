import { Badge } from "@/components/ui/badge"
import type { OrderPaymentStatus, OrderStatus } from "@/lib/dashboard-api"

const ORDER_VARIANT: Record<
  OrderStatus,
  "warning" | "default" | "secondary" | "success" | "destructive" | "muted"
> = {
  pending: "warning",
  confirmed: "secondary",
  shipped: "default",
  delivered: "success",
  cancelled: "destructive",
  refunded: "muted",
}

const PAY_VARIANT: Record<
  OrderPaymentStatus,
  "warning" | "success" | "destructive" | "muted"
> = {
  unpaid: "warning",
  paid: "success",
  failed: "destructive",
  refunded: "muted",
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant={ORDER_VARIANT[status]} className="capitalize">
      {status}
    </Badge>
  )
}

export function PaymentStatusBadge({ status }: { status: OrderPaymentStatus }) {
  return (
    <Badge variant={PAY_VARIANT[status]} className="capitalize">
      {status}
    </Badge>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: string | number
  hint?: string
  icon?: React.ReactNode
}) {
  return (
    <div className="shadow-surface rounded-2xl border border-border/80 bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {icon ? (
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-display text-2xl font-extrabold tracking-tight text-heading tabular-nums">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}
