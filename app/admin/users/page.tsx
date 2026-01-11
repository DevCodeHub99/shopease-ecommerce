"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Search, Eye, Mail, Phone, MapPin, Calendar, ShoppingBag, Shield, ShieldCheck, 
  CheckCircle, XCircle, Loader2, User as UserIcon, Ban, AlertTriangle, Clock, 
  Trash2, UserX, RotateCcw, Flag
} from "lucide-react"
import useSWR, { mutate } from "swr"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface User {
  _id: string
  name: string
  email: string
  phone?: string
  role: string
  emailVerified: boolean
  twoFactorEnabled?: boolean
  profilePicture?: string
  accountStatus?: "active" | "suspended" | "blocked" | "deleted"
  statusReason?: string
  statusChangedAt?: string
  isDeleted?: boolean
  deletedAt?: string
  deletionReason?: string
  deletionType?: "self" | "admin"
  addresses?: { label: string; street: string; city: string; state: string; pincode: string; isDefault: boolean }[]
  createdAt: string
  orderCount?: number
}

const statusConfig = {
  active: { label: "Active", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", icon: CheckCircle },
  suspended: { label: "Suspended", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400", icon: Clock },
  blocked: { label: "Blocked", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", icon: Ban },
  deleted: { label: "Deleted", color: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400", icon: Trash2 },
}

export default function AdminUsersPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [userFilter, setUserFilter] = useState<"active" | "deleted" | "all">("active")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [updating, setUpdating] = useState(false)
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [newStatus, setNewStatus] = useState<string>("")
  const [statusReason, setStatusReason] = useState("")

  const queryParams = new URLSearchParams({
    page: page.toString(),
    search,
    ...(userFilter === "deleted" ? { onlyDeleted: "true" } : {}),
    ...(userFilter === "all" ? { showDeleted: "true" } : {}),
  })

  const { data, isLoading } = useSWR(`/api/admin/users?${queryParams}`, fetcher)
  const users: User[] = data?.users || []
  const pagination = data?.pagination || { total: 0, pages: 1 }
  const stats = data?.stats || { total: 0, verified: 0, admins: 0, deleted: 0 }

  const handleToggleVerification = async (userId: string, currentStatus: boolean) => {
    setUpdating(true)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailVerified: !currentStatus }),
      })
      if (res.ok) {
        mutate(`/api/admin/users?${queryParams}`)
        if (selectedUser?._id === userId) setSelectedUser({ ...selectedUser, emailVerified: !currentStatus })
      }
    } catch { alert("Failed to update user") }
    finally { setUpdating(false) }
  }

  const openStatusDialog = (status: string) => {
    setNewStatus(status)
    setStatusReason("")
    setStatusDialogOpen(true)
  }

  const handleStatusChange = async () => {
    if (!selectedUser || !newStatus) return
    setUpdating(true)
    try {
      const res = await fetch(`/api/admin/users/${selectedUser._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountStatus: newStatus, statusReason }),
      })
      if (res.ok) {
        mutate(`/api/admin/users?${queryParams}`)
        setSelectedUser({ ...selectedUser, accountStatus: newStatus as User["accountStatus"], statusReason })
        setStatusDialogOpen(false)
      }
    } catch { alert("Failed to update status") }
    finally { setUpdating(false) }
  }

  const handleRestoreUser = async (userId: string) => {
    if (!confirm("Are you sure you want to restore this user? They will be able to login again.")) return
    setUpdating(true)
    try {
      const res = await fetch(`/api/admin/users/${userId}/restore`, { method: "POST" })
      if (res.ok) {
        mutate(`/api/admin/users?${queryParams}`)
        if (selectedUser?._id === userId) {
          setSelectedUser({ ...selectedUser, isDeleted: false, accountStatus: "active" })
        }
        alert("User restored successfully")
      } else {
        const data = await res.json()
        alert(data.error || "Failed to restore user")
      }
    } catch { alert("Failed to restore user") }
    finally { setUpdating(false) }
  }

  const handleAdminDelete = async () => {
    if (!selectedUser) return
    setUpdating(true)
    try {
      const res = await fetch(`/api/admin/users/${selectedUser._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          isDeleted: true, 
          accountStatus: "deleted",
          deletionType: "admin",
          deletionReason: statusReason || "Deleted by admin"
        }),
      })
      if (res.ok) {
        mutate(`/api/admin/users?${queryParams}`)
        setStatusDialogOpen(false)
        setSelectedUser(null)
      }
    } catch { alert("Failed to delete user") }
    finally { setUpdating(false) }
  }

  const getStatusBadge = (user: User) => {
    if (user.isDeleted) {
      return (
        <Badge className="bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
          <Trash2 className="h-3 w-3 mr-1" />
          Deleted
        </Badge>
      )
    }
    const status = user.accountStatus || "active"
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active
    const Icon = config.icon
    return <Badge className={config.color}><Icon className="h-3 w-3 mr-1" />{config.label}</Badge>
  }

  const getUserDisplayName = (user: User) => {
    if (user.isDeleted) {
      return (
        <span className="flex items-center gap-1">
          <span className="line-through text-muted-foreground">{user.name}</span>
          <Flag className="h-3 w-3 text-red-500" title="Deleted Account" />
        </span>
      )
    }
    return user.name
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Users</h1><p className="text-muted-foreground">Manage customer accounts</p></div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <UserIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" /></div>
          <div><p className="text-2xl font-bold">{stats.total}</p><p className="text-sm text-muted-foreground">Active Users</p></div>
        </div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" /></div>
          <div><p className="text-2xl font-bold">{stats.verified}</p><p className="text-sm text-muted-foreground">Verified</p></div>
        </div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
            <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" /></div>
          <div><p className="text-2xl font-bold">{stats.admins}</p><p className="text-sm text-muted-foreground">Admins</p></div>
        </div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <UserX className="h-5 w-5 text-gray-600 dark:text-gray-400" /></div>
          <div><p className="text-2xl font-bold">{stats.deleted}</p><p className="text-sm text-muted-foreground">Deleted</p></div>
        </div></CardContent></Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or email..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
        </div>
        <Tabs value={userFilter} onValueChange={(v) => { setUserFilter(v as typeof userFilter); setPage(1); }}>
          <TabsList>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="deleted">Deleted</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader><TableRow>
            <TableHead>User</TableHead><TableHead>Email</TableHead><TableHead>Verification</TableHead>
            <TableHead>Status</TableHead><TableHead>Joined</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
            ) : users.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No users found</TableCell></TableRow>
            ) : users.map((user) => (
              <TableRow key={user._id} className={`cursor-pointer hover:bg-secondary/50 ${user.isDeleted ? "opacity-60" : ""}`} onClick={() => setSelectedUser(user)}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className={`relative h-10 w-10 rounded-full flex items-center justify-center overflow-hidden ${user.isDeleted ? "bg-gray-200 dark:bg-gray-700" : "bg-primary/10"}`}>
                      {user.profilePicture && !user.isDeleted ? <Image src={user.profilePicture} alt={user.name} fill className="object-cover" /> : 
                        <span className={`text-sm font-medium ${user.isDeleted ? "text-gray-500" : "text-primary"}`}>{user.name?.charAt(0).toUpperCase()}</span>}
                    </div>
                    <div>
                      <p className="font-medium">{getUserDisplayName(user)}</p>
                      {user.role === "admin" && <Badge variant="default" className="text-xs mt-0.5"><Shield className="h-3 w-3 mr-1" />Admin</Badge>}
                    </div>
                  </div>
                </TableCell>
                <TableCell className={user.isDeleted ? "text-muted-foreground" : ""}>{user.email}</TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    {user.emailVerified ? <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 w-fit"><CheckCircle className="h-3 w-3 mr-1" />Verified</Badge> : 
                      <Badge variant="secondary" className="w-fit"><XCircle className="h-3 w-3 mr-1" />Unverified</Badge>}
                    {user.twoFactorEnabled && <Badge variant="outline" className="text-blue-600 border-blue-300 w-fit"><ShieldCheck className="h-3 w-3 mr-1" />2FA</Badge>}
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(user)}</TableCell>
                <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}><Eye className="h-4 w-4" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" onClick={() => setPage(page - 1)} disabled={page === 1}>Previous</Button>
          <span className="flex items-center px-4 text-sm">Page {page} of {pagination.pages}</span>
          <Button variant="outline" onClick={() => setPage(page + 1)} disabled={page === pagination.pages}>Next</Button>
        </div>
      )}

      {/* User Detail Dialog */}
      <Dialog open={!!selectedUser && !statusDialogOpen} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>User Details</DialogTitle></DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              {/* Deleted Banner */}
              {selectedUser.isDeleted && (
                <div className="p-4 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-start gap-3">
                    <UserX className="h-5 w-5 text-gray-600 dark:text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 dark:text-gray-200">Account Deleted</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedUser.deletionType === "self" ? "User deleted their own account" : "Deleted by admin"}
                        {selectedUser.deletedAt && ` on ${new Date(selectedUser.deletedAt).toLocaleDateString()}`}
                      </p>
                      {selectedUser.deletionReason && (
                        <p className="text-sm text-gray-500 mt-1">Reason: {selectedUser.deletionReason}</p>
                      )}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleRestoreUser(selectedUser._id)} disabled={updating}>
                      <RotateCcw className="h-4 w-4 mr-1" />Restore
                    </Button>
                  </div>
                </div>
              )}

              {/* User Header */}
              <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-lg">
                <div className={`relative h-16 w-16 rounded-full flex items-center justify-center overflow-hidden ${selectedUser.isDeleted ? "bg-gray-200" : "bg-primary/10"}`}>
                  {selectedUser.profilePicture && !selectedUser.isDeleted ? <Image src={selectedUser.profilePicture} alt={selectedUser.name} fill className="object-cover" /> : 
                    <span className="text-2xl font-bold text-primary">{selectedUser.name?.charAt(0).toUpperCase()}</span>}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    {selectedUser.name}
                    {selectedUser.isDeleted && <Flag className="h-4 w-4 text-red-500" />}
                  </h3>
                  <p className="text-muted-foreground">{selectedUser.email}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <Badge variant={selectedUser.role === "admin" ? "default" : "secondary"}>{selectedUser.role}</Badge>
                    {selectedUser.emailVerified ? <Badge className="bg-green-100 text-green-700">Verified</Badge> : <Badge variant="secondary">Unverified</Badge>}
                    {getStatusBadge(selectedUser)}
                  </div>
                </div>
              </div>

              {/* Status Reason if suspended/blocked */}
              {!selectedUser.isDeleted && selectedUser.accountStatus && selectedUser.accountStatus !== "active" && selectedUser.statusReason && (
                <div className={`p-3 rounded-lg ${selectedUser.accountStatus === "blocked" ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800" : "bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800"}`}>
                  <div className="flex items-start gap-2">
                    <AlertTriangle className={`h-4 w-4 mt-0.5 ${selectedUser.accountStatus === "blocked" ? "text-red-600" : "text-yellow-600"}`} />
                    <div>
                      <p className="text-sm font-medium">{selectedUser.accountStatus === "blocked" ? "Account Blocked" : "Account Suspended"}</p>
                      <p className="text-sm text-muted-foreground">{selectedUser.statusReason}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Contact Info */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div><p className="text-xs text-muted-foreground">Email</p><p className="text-sm font-medium">{selectedUser.email}</p></div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <div><p className="text-xs text-muted-foreground">Phone</p><p className="text-sm font-medium">{selectedUser.phone || "Not provided"}</p></div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div><p className="text-xs text-muted-foreground">Joined</p><p className="text-sm font-medium">{new Date(selectedUser.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p></div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
                  <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                  <div><p className="text-xs text-muted-foreground">Orders</p><p className="text-sm font-medium">{selectedUser.orderCount || 0} orders</p></div>
                </div>
              </div>

              {/* Addresses */}
              {selectedUser.addresses && selectedUser.addresses.length > 0 && !selectedUser.isDeleted && (
                <div>
                  <h4 className="font-medium mb-3">Saved Addresses</h4>
                  <div className="space-y-2">
                    {selectedUser.addresses.map((addr, idx) => (
                      <div key={idx} className="p-3 bg-secondary/30 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium text-sm">{addr.label}</span>
                          {addr.isDefault && <Badge variant="outline" className="text-xs">Default</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground ml-6">{addr.street}, {addr.city}, {addr.state} - {addr.pincode}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Admin Actions */}
              {selectedUser.role !== "admin" && !selectedUser.isDeleted && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">Admin Actions</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Email Verification</p>
                        <p className="text-xs text-muted-foreground">Manually verify or revoke</p>
                      </div>
                      <Button variant={selectedUser.emailVerified ? "outline" : "default"} size="sm" onClick={() => handleToggleVerification(selectedUser._id, selectedUser.emailVerified)} disabled={updating}>
                        {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : selectedUser.emailVerified ? <><XCircle className="h-4 w-4 mr-1" />Revoke</> : <><CheckCircle className="h-4 w-4 mr-1" />Verify</>}
                      </Button>
                    </div>

                    <div className="p-3 bg-secondary/30 rounded-lg">
                      <p className="text-sm font-medium mb-2">Account Status</p>
                      <div className="flex flex-wrap gap-2">
                        <Button variant={selectedUser.accountStatus === "active" || !selectedUser.accountStatus ? "default" : "outline"} size="sm" onClick={() => openStatusDialog("active")} disabled={updating || selectedUser.accountStatus === "active" || !selectedUser.accountStatus}>
                          <CheckCircle className="h-4 w-4 mr-1" />Activate
                        </Button>
                        <Button variant="outline" size="sm" className="text-yellow-600 border-yellow-300 hover:bg-yellow-50" onClick={() => openStatusDialog("suspended")} disabled={updating || selectedUser.accountStatus === "suspended"}>
                          <Clock className="h-4 w-4 mr-1" />Suspend
                        </Button>
                        <Button variant="outline" size="sm" className="text-red-600 border-red-300 hover:bg-red-50" onClick={() => openStatusDialog("blocked")} disabled={updating || selectedUser.accountStatus === "blocked"}>
                          <Ban className="h-4 w-4 mr-1" />Block
                        </Button>
                      </div>
                    </div>

                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <p className="text-sm font-medium text-red-800 dark:text-red-200 mb-2">Danger Zone</p>
                      <Button variant="outline" size="sm" className="text-red-600 border-red-300 hover:bg-red-100" onClick={() => { setNewStatus("delete"); setStatusReason(""); setStatusDialogOpen(true); }}>
                        <Trash2 className="h-4 w-4 mr-1" />Delete Account
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Status Change Dialog */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {newStatus === "blocked" && <Ban className="h-5 w-5 text-red-600" />}
              {newStatus === "suspended" && <Clock className="h-5 w-5 text-yellow-600" />}
              {newStatus === "active" && <CheckCircle className="h-5 w-5 text-green-600" />}
              {newStatus === "delete" && <Trash2 className="h-5 w-5 text-red-600" />}
              {newStatus === "blocked" ? "Block Account" : newStatus === "suspended" ? "Suspend Account" : newStatus === "delete" ? "Delete Account" : "Activate Account"}
            </DialogTitle>
            <DialogDescription>
              {newStatus === "blocked" && "This will permanently block the user from accessing their account."}
              {newStatus === "suspended" && "This will temporarily suspend the user's account."}
              {newStatus === "active" && "This will restore full access to the user's account."}
              {newStatus === "delete" && "This will soft-delete the account. The user won't be able to login or re-register with this email."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {newStatus !== "active" && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Reason {newStatus === "delete" ? "(required)" : "(optional)"}</label>
                <Textarea 
                  placeholder={newStatus === "delete" ? "e.g., Spam account, Fraudulent activity..." : "e.g., Suspicious activity..."}
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  rows={3}
                />
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
              <Button 
                variant={newStatus === "blocked" || newStatus === "delete" ? "destructive" : newStatus === "suspended" ? "outline" : "default"}
                onClick={newStatus === "delete" ? handleAdminDelete : handleStatusChange}
                disabled={updating || (newStatus === "delete" && !statusReason)}
              >
                {updating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                {newStatus === "blocked" ? "Block User" : newStatus === "suspended" ? "Suspend User" : newStatus === "delete" ? "Delete User" : "Activate User"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
