"use client"

import * as React from "react"
import { Loader2, Pencil, Plus, Tags, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/feedback/empty-state"
import { TableSkeleton } from "@/components/feedback/loading-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { dashboardApi } from "@/lib/dashboard-api"
import type { CategoryRecord } from "@/lib/marketplace-types"

export function AdminCategoriesClient() {
  const [items, setItems] = React.useState<CategoryRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<CategoryRecord | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [image, setImage] = React.useState("")
  const [isActive, setIsActive] = React.useState(true)

  const refresh = React.useCallback(async () => {
    const list = await dashboardApi.listAdminCategories()
    setItems(list)
  }, [])

  React.useEffect(() => {
    let active = true
    dashboardApi
      .listAdminCategories()
      .then((list) => {
        if (active) setItems(list)
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof Error ? err.message : "Could not load categories."
          )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function openCreate() {
    setEditing(null)
    setName("")
    setDescription("")
    setImage("")
    setIsActive(true)
    setOpen(true)
  }

  function openEdit(cat: CategoryRecord) {
    setEditing(cat)
    setName(cat.name)
    setDescription(cat.description)
    setImage(cat.image)
    setIsActive(cat.isActive)
    setOpen(true)
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (name.trim().length < 2) {
      toast.error("Category name must be at least 2 characters.")
      return
    }
    setSaving(true)
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        image: image.trim(),
        isActive,
      }
      if (editing) {
        await dashboardApi.updateCategory(editing.id, payload)
        toast.success("Category updated.")
      } else {
        await dashboardApi.createCategory(payload)
        toast.success("Category created.")
      }
      setOpen(false)
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(cat: CategoryRecord) {
    try {
      await dashboardApi.deleteCategory(cat.id)
      toast.success(`Deleted "${cat.name}".`)
      await refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete category.")
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">
          {items.length} {items.length === 1 ? "category" : "categories"}
        </span>
        <Button onClick={openCreate} className="rounded-full">
          <Plus className="size-4" />
          New Category
        </Button>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {loading ? (
        <TableSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Tags className="size-6" />}
          title="No categories yet"
          description="Create active categories so sellers can submit pre-owned listings."
          actions={
            <Button onClick={openCreate} className="rounded-full">
              <Plus className="size-4" />
              Create first category
            </Button>
          }
        />
      ) : (
        <div className="shadow-surface overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((cat) => (
                  <tr key={cat.id} className="hover:bg-muted/25">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-heading">{cat.name}</p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {cat.description || "No description"}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.isActive ? "success" : "muted"}>
                        {cat.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => openEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => void handleDelete(cat)}
                          aria-label={`Delete ${cat.name}`}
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit category" : "Create category"}</DialogTitle>
            <DialogDescription>
              Categories referenced by existing listings cannot be deleted.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <FormField id="cat-name" label="Name" required>
              <Input
                id="cat-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Laptops & Tech"
              />
            </FormField>
            <FormField id="cat-desc" label="Description">
              <Textarea
                id="cat-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short category summary…"
              />
            </FormField>
            <FormField id="cat-img" label="Image URL (optional)">
              <Input
                id="cat-img"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
              />
            </FormField>
            <div className="flex items-center gap-2">
              <Checkbox
                id="cat-active"
                checked={isActive}
                onCheckedChange={(v) => setIsActive(v === true)}
              />
              <Label htmlFor="cat-active" className="font-normal">
                Active (visible publicly &amp; selectable by sellers)
              </Label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="animate-spin" /> : null}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
