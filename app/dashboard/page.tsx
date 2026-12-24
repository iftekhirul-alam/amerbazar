import { redirect } from "next/navigation"

import { dashboardPathFor } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const dynamic = "force-dynamic"

/** Redirects `/dashboard` to the signed-in user's role-specific dashboard. */
export default async function DashboardRootRedirect() {
  const user = await requireUser("/dashboard")
  redirect(dashboardPathFor(user.role))
}
