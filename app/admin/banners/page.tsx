"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Plus, Pencil, Trash2, Loader2, Eye, EyeOff, 
  ImageIcon, Link as LinkIcon, ArrowUp, ArrowDown, AlertTriangle
} from "lucide-react"
import useSWR, { mutate } from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface Banner {
  _id: string
  title: string
  subtitle: string
  description: string
  cta: string
  link: string
  linkType: string
  image: string
  isActive: boolean
  order: number
}

interface BannerForm {
  title: string
  subtitle: string
  description: string
  cta: string
  linkType: string
  link: string
  image: string
  isActive: boolean
}

interface Category {
  _id: string
  name: string
  slug: string
}

const emptyForm: BannerForm = {
  title: "",
  subtitle: "",
  description: "",
  cta: "Shop Now",
  linkType: "all-products",
  link: "/products",
  image: "",
  isActive: true,
}

// Predefined link options
const staticLinks = [
  { value: "all-products", label: "All Products", path: "/products" },
  { value: "new-arrivals", label: "New Arrivals", path: "/products?new=true" },
  { value: "featured", label: "Featured Products", path: "/products?featured=true" },
  { value: "contact", label: "Contact Us", path: "/contact" },
]

export default function AdminBannersPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null)
  const [deletingBanner, setDeletingBanner] = useState<Banner | null>(null)
  const [form, setForm] = useState<BannerForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])

  const { data, isLoading } = useSWR("/api/admin/banners", fetcher)
  const banners: Banner[] = data?.banners || []

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories")
        if (res.ok) {
          const data = await res.json()
          setCategories(data.categories || [])
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error)
      }
    }
    fetchCategories()
  }, [])

  const getLinkPath = (linkType: string): string => {
    const staticLink = staticLinks.find(l => l.value === linkType)
    if (staticLink) return staticLink.path
    if (linkType.startsWith("category-")) {
      const slug = linkType.replace("category-", "")
      return `/products?category=${slug}`
    }
    return "/products"
  }

  const getLinkTypeFromPath = (path: string): string => {
    if (!path) return "all-products"
    const staticLink = staticLinks.find(l => l.path === path)
    if (staticLink) return staticLink.value
    const categoryMatch = path.match(/\/products\?category=([^&]+)/)
    if (categoryMatch) return `category-${categoryMatch[1]}`
    return "all-products"
  }

  const getLinkDisplayName = (linkType: string): string => {
    const staticLink = staticLinks.find(l => l.value === linkType)
    if (staticLink) return staticLink.label
    if (linkType.startsWith("category-")) {
      const slug = linkType.replace("category-", "")
      const category = categories.find(c => c.slug === slug)
      return category ? category.name : slug
    }
    return "All Products"
  }

  const handleOpenCreate = () => {
    setEditingBanner(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const handleOpenEdit = (banner: Banner) => {
    setEditingBanner(banner)
    setForm({
      title: banner.title,
      subtitle: banner.subtitle || "",
      description: banner.description || "",
      cta: banner.cta || "Shop Now",
      linkType: banner.linkType || getLinkTypeFromPath(banner.link),
      link: banner.link || "/products",
      image: banner.image || "",
      isActive: banner.isActive,
    })
    setDialogOpen(true)
  }

  const handleLinkTypeChange = (value: string) => {
    setForm({ ...form, linkType: value, link: getLinkPath(value) })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const url = editingBanner ? `/api/admin/banners/${editingBanner._id}` : "/api/admin/banners"
      const res = await fetch(url, {
        method: editingBanner ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, link: getLinkPath(form.linkType) }),
      })
      if (res.ok) {
        setDialogOpen(false)
        setForm(emptyForm)
        setEditingBanner(null)
        mutate("/api/admin/banners")
      } else {
        const data = await res.json()
        alert(data.error || "Failed to save banner")
      }
    } catch { alert("Failed to save banner") }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deletingBanner) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/banners/${deletingBanner._id}`, { method: "DELETE" })
      if (res.ok) {
        setDeleteDialogOpen(false)
        setDeletingBanner(null)
        mutate("/api/admin/banners")
      }
    } catch { alert("Failed to delete banner") }
    finally { setDeleting(false) }
  }

  const toggleActive = async (banner: Banner) => {
    setTogglingId(banner._id)
    try {
      await fetch(`/api/admin/banners/${banner._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !banner.isActive }),
      })
      mutate("/api/admin/banners")
    } catch { alert("Failed to update banner") }
    finally { setTogglingId(null) }
  }

  const moveOrder = async (banner: Banner, direction: "up" | "down") => {
    const currentIndex = banners.findIndex(b => b._id === banner._id)
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1
    if (targetIndex < 0 || targetIndex >= banners.length) return
    const targetBanner = banners[targetIndex]
    try {
      await Promise.all([
        fetch(`/api/admin/banners/${banner._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order: targetBanner.order }) }),
        fetch(`/api/admin/banners/${targetBanner._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order: banner.order }) }),
      ])
      mutate("/api/admin/banners")
    } catch { alert("Failed to reorder banners") }
  }

  const activeBanners = banners.filter(b => b.isActive).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Hero Banners</h1>
          <p className="text-muted-foreground">Manage homepage hero slider banners</p>
        </div>
        <Button onClick={handleOpenCreate}><Plus className="h-4 w-4 mr-2" />Add Banner</Button>
      </div>

      <div className="flex gap-4">
        <Badge variant="outline" className="px-3 py-1">{banners.length} Total</Badge>
        <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-3 py-1">{activeBanners} Active</Badge>
        <Badge variant="secondary" className="px-3 py-1">{banners.length - activeBanners} Inactive</Badge>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : banners.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center justify-center py-12">
          <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="font-medium mb-1">No banners yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Create your first hero banner.</p>
          <Button onClick={handleOpenCreate}><Plus className="h-4 w-4 mr-2" />Add Banner</Button>
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {banners.map((banner, index) => (
            <Card key={banner._id} className={`${!banner.isActive ? "opacity-60" : ""}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col gap-1">
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveOrder(banner, "up")} disabled={index === 0}><ArrowUp className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveOrder(banner, "down")} disabled={index === banners.length - 1}><ArrowDown className="h-4 w-4" /></Button>
                  </div>
                  <div className="relative w-32 h-20 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                    {banner.image ? <Image src={banner.image} alt={banner.title} fill className="object-cover" /> : <div className="flex items-center justify-center h-full"><ImageIcon className="h-8 w-8 text-muted-foreground" /></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium truncate">{banner.title}</h3>
                      {banner.isActive ? <Badge className="bg-green-100 text-green-700 text-xs">Active</Badge> : <Badge variant="secondary" className="text-xs">Inactive</Badge>}
                    </div>
                    {banner.subtitle && <p className="text-sm text-muted-foreground truncate">{banner.subtitle}</p>}
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <LinkIcon className="h-3 w-3" />
                      <span className="truncate">{getLinkDisplayName(banner.linkType || getLinkTypeFromPath(banner.link))}</span>
                      <span className="px-2 py-0.5 bg-secondary rounded">{banner.cta}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => toggleActive(banner)} disabled={togglingId === banner._id} title={banner.isActive ? "Deactivate" : "Activate"}>
                      {togglingId === banner._id ? <Loader2 className="h-4 w-4 animate-spin" /> : banner.isActive ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(banner)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => { setDeletingBanner(banner); setDeleteDialogOpen(true); }}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingBanner ? "Edit Banner" : "Add Banner"}</DialogTitle>
            <DialogDescription>{editingBanner ? "Update the banner details." : "Create a new hero banner for the homepage."}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., Summer Collection" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subtitle">Subtitle</Label>
                <Input id="subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="e.g., Up to 50% Off" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description for the banner" rows={2} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cta">Button Text</Label>
                <Input id="cta" value={form.cta} onChange={(e) => setForm({ ...form, cta: e.target.value })} placeholder="e.g., Shop Now" />
              </div>
              <div className="space-y-2">
                <Label>Button Links To</Label>
                <Select value={form.linkType} onValueChange={handleLinkTypeChange}>
                  <SelectTrigger><SelectValue placeholder="Select destination" /></SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Pages</SelectLabel>
                      {staticLinks.map((link) => (<SelectItem key={link.value} value={link.value}>{link.label}</SelectItem>))}
                    </SelectGroup>
                    {categories.length > 0 && (
                      <SelectGroup>
                        <SelectLabel>Categories</SelectLabel>
                        {categories.map((category) => (<SelectItem key={category._id} value={`category-${category.slug}`}>{category.name}</SelectItem>))}
                      </SelectGroup>
                    )}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Where should the button take users?</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="image">Image URL</Label>
              <Input id="image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://example.com/banner.jpg" />
              <p className="text-xs text-muted-foreground">Recommended: 1920x600 pixels</p>
              {form.image && (
                <div className="relative w-full h-40 rounded-lg overflow-hidden bg-secondary mt-2">
                  <Image src={form.image} alt="Preview" fill className="object-cover" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg" }} />
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Switch id="isActive" checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
              <Label htmlFor="isActive">Active (visible on homepage)</Label>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{editingBanner ? "Updating..." : "Creating..."}</> : editingBanner ? "Update Banner" : "Create Banner"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-destructive" />Delete Banner</DialogTitle>
            <DialogDescription>Are you sure you want to delete &quot;{deletingBanner?.title}&quot;? This cannot be undone.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Deleting...</> : "Delete Banner"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
