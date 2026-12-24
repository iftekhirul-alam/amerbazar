"use client"

import * as React from "react"
import { Ban, CheckCircle2, ChevronLeft, ChevronRight, Search, Users } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import type { PaginationMeta } from "@/lib/api"
import { dashboardApi, type AdminUserRecord } from "@/lib/dashboard-api"
import { formatDate } from "@/lib/format"
import { roleLabels, sellerStatusLabels } from "@/lib/roles"

const DEFAULT_META: PaginationMeta = { page: 1, limit: 12, total: 0, pages: 1 }

export function AdminUsersClient({ currentAdminId }: { currentAdminId: string }) {
  const [items, setItems] = React.useState<AdminUserRecord[]>([])
  const [meta, setMeta] = React.useState<PaginationMeta>(DEFAULT_META)
  const [roleFilter, setRoleFilter] = React.useState("all")
  const [queryDraft, setQueryDraft] = React.useState("")
  const [query, setQuery] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const fetchUsers = React.useCallback(async () => {
    return dashboardApi.listUsers({
      role: roleFilter === "all" ? undefined : roleFilter,
      q: query || undefined,
      page,
      limit: 12,
    })
  }, [page, query, roleFilter])

  React.useEffect(() => {
    let active = true
    fetchUsers()
      .then((res) => {
        if (!active) return
        setError(null)
        setItems(res.items)
        setMeta(res.meta)
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof Error ? err.message : "Could not load users.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchUsers])

  async function toggleBan(user: AdminUserRecord) {
    setBusyId(user.id)
    try {
      await dashboardApi.setUserBan(
        user.id,
        !user.isBanned,
        !user.isBanned ? "Suspended by administrator" : undefined
      )
      toast.success(user.isBanned ? "User unbanned." : "User suspended.")
      const fresh = await fetchUsers()
      setItems(fresh.items)
      setMeta(fresh.meta)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setLoading(true)
            setPage(1)
            setQuery(queryDraft.trim())
          }}
          className="relative flex flex-1 items-center gap-2 sm:max-w-sm"
        >
          <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
          <Input
            value={queryDraft}
            onChange={(e) => setQueryDraft(e.target.value)}
            placeholder="Search name, email, or shop…"
            className="pl-9"
          />
          <Button type="submit" size="sm" variant="outline">
            Search
          </Button>
        </form>

        <div className="w-40">
          <Select
            value={roleFilter}
            aria-label="Filter users by role"
            onChange={(e) => {
              setLoading(true)
              setPage(1)
              setRoleFilter(e.target.value)
            }}
          >
            <option value="all">All roles</option>
            <option value="user">Buyers</option>
            <option value="seller">Sellers</option>
            <option value="admin">Admins</option>
          </Select>
        </div>

        <span className="ml-auto text-xs text-muted-foreground">
          {meta.total} {meta.total === 1 ? "user" : "users"}
        </span>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title="No users found"
          description="Try clearing your search or switching role filters."
        />
      ) : (
        <div className="shadow-surface overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((u) => {
                  const isSelf = u.id === currentAdminId
                  return (
                    <tr key={u.id} className="hover:bg-muted/25">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-heading">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="secondary">{roleLabels[u.role]}</Badge>
                          {u.role === "seller" && u.sellerStatus !== "none" ? (
                            <Badge
                              variant={
                                u.sellerStatus === "approved"
                                  ? "success"
                                  : u.sellerStatus === "rejected"
                                    ? "destructive"
                                    : "warning"
                              }
                            >
                              {sellerStatusLabels[u.sellerStatus]}
                            </Badge>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {u.isBanned ? (
                          <Badge variant="destructive">Banned</Badge>
                        ) : (
                          <Badge variant="success">Active</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="xs"
                          variant={u.isBanned ? "outline" : "destructive"}
                          disabled={isSelf || busyId === u.id}
                          onClick={() => void toggleBan(u)}
                        >
                          {u.isBanned ? (
                            <>
                              <CheckCircle2 className="size-3.5" />
                              Unban
                            </>
                          ) : (
                            <>
                              <Ban className="size-3.5" />
                              Ban
                            </>
                          )}
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {meta.pages > 1 ? (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page <= 1}
            onClick={() => {
              setLoading(true)
              setPage((p) => Math.max(1, p - 1))
            }}
            className="rounded-full"
          >
            <ChevronLeft className="size-4" />
            Previous
          </Button>
          <span className="px-3 text-xs font-medium tabular-nums">
            {meta.page} / {meta.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page >= meta.pages}
            onClick={() => {
              setLoading(true)
              setPage((p) => p + 1)
            }}
            className="rounded-full"
          >
            Next
            <ChevronRight className="size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  )
}
