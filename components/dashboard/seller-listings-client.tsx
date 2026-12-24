"use client"

import * as React from "react"
import Link from "next/link"
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import { ImageInput } from "@/components/images/image-input"
import {
  ConditionBadge,
  ListingStatusBadge,
  type ListingCondition,
  type ListingStatus,
} from "@/components/marketplace/status-badges"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { PaginationMeta } from "@/lib/api"
import { formatMoney, marketplaceApi } from "@/lib/marketplace-api"
import type { CategoryRecord, ListingRecord } from "@/lib/marketplace-types"

const DEFAULT_META: PaginationMeta = { page: 1, limit: 10, total: 0, pages: 1 }

export function SellerListingsClient({
  categories,
}: {
  categories: CategoryRecord[]
}) {
  const [items, setItems] = React.useState<ListingRecord[]>([])
  const [meta, setMeta] = React.useState<PaginationMeta>(DEFAULT_META)
  const [statusFilter, setStatusFilter] = React.useState<ListingStatus | "all">(
    "all"
  )
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  // Modal state
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<ListingRecord | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [price, setPrice] = React.useState("")
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "")
  const [condition, setCondition] = React.useState<ListingCondition>("like-new")
  const [location, setLocation] = React.useState("")
  const [images, setImages] = React.useState<string[]>([])

  const [deleteTarget, setDeleteTarget] = React.useState<ListingRecord | null>(
    null
  )
  const [deleting, setDeleting] = React.useState(false)

  const load = React.useCallback(async () => {
    const result = await marketplaceApi.listMyListings({
      status: statusFilter === "all" ? undefined : statusFilter,
      page,
      limit: 10,
    })
    return result
  }, [page, statusFilter])

  React.useEffect(() => {
    let active = true
    load()
      .then((res) => {
        if (!active) return
        setError(null)
        setItems(res.items)
        setMeta(res.meta)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Could not load your listings."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [load])

  function openCreate() {
    setEditing(null)
    setFormError(null)
    setTitle("")
    setDescription("")
    setPrice("")
    setCategoryId(categories[0]?.id ?? "")
    setCondition("like-new")
    setLocation("")
    setImages([])
    setDialogOpen(true)
  }

  function openEdit(item: ListingRecord) {
    setEditing(item)
    setFormError(null)
    setTitle(item.title)
    setDescription(item.description)
    setPrice(String(item.price))
    setCategoryId(item.categoryId)
    setCondition(item.condition)
    setLocation(item.location)
    setImages(item.images)
    setDialogOpen(true)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const numPrice = Number(price)
    if (title.trim().length < 3) {
      setFormError("Title must be at least 3 characters.")
      return
    }
    if (description.trim().length < 20) {
      setFormError("Description must be at least 20 characters.")
      return
    }
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      setFormError("Enter a valid non-negative price in BDT.")
      return
    }
    if (!categoryId) {
      setFormError("Please select an active category.")
      return
    }
    if (location.trim().length < 2) {
      setFormError("Location must be at least 2 characters.")
      return
    }
    if (images.length === 0) {
      setFormError("Add at least 1 valid https:// product image URL.")
      return
    }

    setSaving(true)
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        price: numPrice,
        currency: "BDT" as const,
        categoryId,
        condition,
        location: location.trim(),
        images,
      }

      if (editing) {
        await marketplaceApi.updateListing(editing.id, payload)
        toast.success("Listing updated.")
      } else {
        await marketplaceApi.createListing(payload)
        toast.success("Listing created and submitted for admin approval.")
      }

      setDialogOpen(false)
      setLoading(true)
      const fresh = await load()
      setItems(fresh.items)
      setMeta(fresh.meta)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save listing."
      setFormError(message)
      toast.error(message)
    } finally {
      setSaving(false)
      setLoading(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await marketplaceApi.deleteListing(deleteTarget.id)
      toast.success("Listing deleted.")
      setDeleteTarget(null)
      const fresh = await load()
      setItems(fresh.items)
      setMeta(fresh.meta)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete listing."
      )
    } finally {
      setDeleting(false)
    }
  }

  const categoryMap = React.useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-44">
            <Select
              value={statusFilter}
              aria-label="Filter my listings by status"
              onChange={(event) => {
                setLoading(true)
                setPage(1)
                setStatusFilter(event.target.value as ListingStatus | "all")
              }}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending review</option>
              <option value="active">Active</option>
              <option value="rejected">Rejected</option>
              <option value="sold">Sold</option>
            </Select>
          </div>
          <span className="text-xs text-muted-foreground">
            {meta.total} {meta.total === 1 ? "listing" : "listings"}
          </span>
        </div>

        <Button
          type="button"
          onClick={openCreate}
          disabled={categories.length === 0}
          className="rounded-full"
        >
          <Plus className="size-4" aria-hidden="true" />
          Create Listing
        </Button>
      </div>

      {categories.length === 0 ? (
        <p className="rounded-xl border border-highlight/35 bg-accent/50 px-4 py-3 text-xs text-heading">
          No active categories exist yet. An administrator must create at least
          one category before new listings can be submitted.
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {loading ? (
        <TableSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No listings found"
          description="Create your first pre-owned listing to submit it for admin approval."
          actions={
            categories.length > 0 ? (
              <Button onClick={openCreate} className="rounded-full">
                <Plus className="size-4" aria-hidden="true" />
                Create Listing
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="shadow-surface overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Condition</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/25">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element -- dynamic backend image URL */}
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="size-12 shrink-0 rounded-lg bg-muted object-cover"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/listings/${item.slug}`}
                            className="line-clamp-1 font-semibold text-heading hover:text-primary"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {categoryMap.get(item.categoryId) ?? "Category"} ·{" "}
                            {item.location} · {item.views} views
                          </p>
                          {item.status === "rejected" && item.rejectionReason ? (
                            <p className="mt-0.5 text-xs text-destructive">
                              Reason: {item.rejectionReason}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-heading tabular-nums">
                      {formatMoney(item.price, item.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <ConditionBadge condition={item.condition} />
                    </td>
                    <td className="px-4 py-3">
                      <ListingStatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={item.status === "sold"}
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${item.title}`}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.title}`}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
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

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit listing" : "Create new listing"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Update your pre-owned listing details."
                : "New seller listings start as pending until approved by an administrator."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {formError ? (
              <p
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                {formError}
              </p>
            ) : null}

            <FormField id="lst-title" label="Title" required>
              <Input
                id="lst-title"
                required
                minLength={3}
                maxLength={100}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. MacBook Air M2 16GB / 512GB"
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="lst-price" label="Price (BDT)" required>
                <Input
                  id="lst-price"
                  type="number"
                  min={0}
                  max={1000000}
                  required
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="45000"
                />
              </FormField>
              <FormField id="lst-category" label="Category" required>
                <Select
                  id="lst-category"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField id="lst-condition" label="Condition" required>
                <Select
                  id="lst-condition"
                  value={condition}
                  onChange={(event) =>
                    setCondition(event.target.value as ListingCondition)
                  }
                >
                  <option value="new">Brand New</option>
                  <option value="like-new">Like New</option>
                  <option value="refurbished">Refurbished</option>
                  <option value="used">Used</option>
                </Select>
              </FormField>
              <FormField id="lst-location" label="City / Location" required>
                <Input
                  id="lst-location"
                  required
                  maxLength={80}
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Dhaka"
                />
              </FormField>
            </div>

            <FormField
              id="lst-desc"
              label="Description"
              required
              hint="Minimum 20 characters."
            >
              <Textarea
                id="lst-desc"
                rows={4}
                required
                minLength={20}
                maxLength={3000}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe condition, battery health, included accessories, and age…"
              />
            </FormField>

            <ImageInput
              id="lst-images"
              label="Product image URLs (1–5)"
              description="Paste https:// image URLs (server-side ImgBB upload proxy is pending approval)."
              multiple
              required
              allowUpload={false}
              value={images}
              onChange={setImages}
              disabled={saving}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : null}
                {saving
                  ? "Saving…"
                  : editing
                    ? "Save changes"
                    : "Submit listing"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete listing?</DialogTitle>
            <DialogDescription>
              This permanently removes{" "}
              <strong className="text-heading">{deleteTarget?.title}</strong>.
              Listings with existing order history cannot be deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleConfirmDelete()}
              disabled={deleting}
            >
              {deleting ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : null}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
