'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import { Search, Plus, Users, Building2, Star, Eye, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface Vendor {
  id: string
  company_name: string
  gst_number: string | null
  business_address: string | null
  category: string
  status: string
  rating: number
  total_pos: number
  total_spend: number
  created_at: string
  profile: {
    first_name: string
    last_name: string
    email: string
    phone: string | null
  } | null
}

const STATUS_TABS = ['All', 'Active', 'Pending', 'Blocked', 'Suspended']
const CATEGORIES = ['IT', 'Furniture', 'Logistics', 'Software', 'Stationery', 'Other']

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    pending: 'bg-amber-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    active: 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    blocked: 'bg-red-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    suspended: 'bg-slate-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
  }
  const labels: Record<string, string> = {
    pending: 'Pending Verification',
    active: 'Active',
    blocked: 'Blocked',
    suspended: 'Suspended',
  }
  return (
    <Badge variant="outline" className={styles[status] ?? ''}>
      {labels[status] ?? status}
    </Badge>
  )
}

export function VendorManagement({ vendors, userRole }: { vendors: Vendor[]; userRole: string }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [detailVendor, setDetailVendor] = useState<Vendor | null>(null)
  const [addLoading, setAddLoading] = useState(false)
  const router = useRouter()

  const canManage = userRole === 'admin' || userRole === 'procurement_officer'

  const filtered = useMemo(() => {
    return vendors.filter((v) => {
      const matchSearch =
        !search ||
        v.company_name.toLowerCase().includes(search.toLowerCase()) ||
        v.profile?.email?.toLowerCase().includes(search.toLowerCase()) ||
        v.gst_number?.toLowerCase().includes(search.toLowerCase()) ||
        v.profile?.phone?.includes(search)

      const matchStatus =
        statusFilter === 'All' || v.status === statusFilter.toLowerCase()

      const matchCategory =
        categoryFilter === 'all' || v.category === categoryFilter

      return matchSearch && matchStatus && matchCategory
    })
  }, [vendors, search, statusFilter, categoryFilter])

  async function handleAddVendor(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setAddLoading(true)
    try {
      const formData = new FormData(e.currentTarget)
      const { addVendor } = await import('@/app/actions/vendors')
      const result = await addVendor({
        company_name: formData.get('company_name') as string,
        gst_number: (formData.get('gst_number') as string) || undefined,
        business_address: formData.get('business_address') as string,
        category: formData.get('category') as string,
        first_name: formData.get('first_name') as string,
        last_name: formData.get('last_name') as string,
        email: formData.get('email') as string,
        phone: (formData.get('phone') as string) || undefined,
      })

      if (result.error) throw new Error(result.error)
      toast.success('Vendor added successfully and welcome email sent!')
      setDialogOpen(false)
      router.refresh()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to add vendor'
      toast.error(message)
    } finally {
      setAddLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vendor Management</h1>
          <p className="text-muted-foreground mt-1">{vendors.length} vendors registered</p>
        </div>
        {canManage && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger render={<Button className="bg-primary hover:bg-primary/90 glow-emerald" id="add-vendor-btn" />}>
              <Plus className="w-4 h-4 mr-2" /> Add Vendor
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text--600 dark:text--400" />
                  Register New Vendor
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddVendor} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="add-company-name">Company Name *</Label>
                  <Input id="add-company-name" name="company_name" required className="bg-muted/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="add-first-name">First Name *</Label>
                    <Input id="add-first-name" name="first_name" required className="bg-muted/50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="add-last-name">Last Name *</Label>
                    <Input id="add-last-name" name="last_name" required className="bg-muted/50" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="add-email">Contact Email *</Label>
                    <Input id="add-email" name="email" type="email" required className="bg-muted/50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="add-phone">Contact Phone</Label>
                    <Input id="add-phone" name="phone" type="tel" className="bg-muted/50" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="add-gst">GST Number</Label>
                    <Input id="add-gst" name="gst_number" className="bg-muted/50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Category *</Label>
                    <Select name="category" required>
                      <SelectTrigger className="bg-muted/50"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-address">Business Address *</Label>
                  <Textarea id="add-address" name="business_address" required rows={2} className="bg-muted/50 resize-none" />
                </div>
                <Button type="submit" disabled={addLoading} className="w-full bg-primary hover:bg-primary/90">
                  {addLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Adding...</> : 'Add Vendor'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search vendors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-muted/50"
            id="vendor-search"
          />
        </div>
        <Select value={categoryFilter} onValueChange={v => setCategoryFilter(v || '')}>
          <SelectTrigger className="w-40 bg-muted/50" id="category-filter">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Status Tabs */}
      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList className="bg-muted/50">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger key={tab} value={tab} className="text-xs">{tab}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Vendors Table */}
      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No vendors found</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Try adjusting your filters or add a new vendor</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">#</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Vendor</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Category</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">GST</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Contact</th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Rating</th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((vendor, idx) => (
                    <tr key={vendor.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 text-muted-foreground">{idx + 1}</td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{vendor.company_name}</p>
                          <p className="text-xs text-muted-foreground">{vendor.profile?.email}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="secondary" className="text-xs">{vendor.category}</Badge>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground font-mono text-xs">{vendor.gst_number ?? '-'}</td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">{vendor.profile?.phone ?? '-'}</td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Star className="w-3 h-3 text--600 dark:text--400 fill-amber-400" />
                          <span className="text-xs">{Number(vendor.rating).toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">{getStatusBadge(vendor.status)}</td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDetailVendor(vendor)}
                          className="text-xs"
                        >
                          <Eye className="w-3 h-3 mr-1" /> View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Vendor Detail Dialog */}
      <Dialog open={!!detailVendor} onOpenChange={() => setDetailVendor(null)}>
        <DialogContent className="max-w-lg">
          {detailVendor && (
            <>
              <DialogHeader>
                <DialogTitle>{detailVendor.company_name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Contact Person</p>
                    <p className="text-sm font-medium">{detailVendor.profile?.first_name} {detailVendor.profile?.last_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm">{detailVendor.profile?.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <p className="text-sm">{detailVendor.profile?.phone ?? '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Category</p>
                    <Badge variant="secondary">{detailVendor.category}</Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">GST Number</p>
                    <p className="text-sm font-mono">{detailVendor.gst_number ?? '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    {getStatusBadge(detailVendor.status)}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Rating</p>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text--600 dark:text--400 fill-amber-400" />
                      <span>{Number(detailVendor.rating).toFixed(1)} / 5</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total POs</p>
                    <p className="text-sm font-medium">{detailVendor.total_pos}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Spend</p>
                    <p className="text-sm font-medium">₹{Number(detailVendor.total_spend).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Registered</p>
                    <p className="text-sm">{new Date(detailVendor.created_at).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
                {detailVendor.business_address && (
                  <div>
                    <p className="text-xs text-muted-foreground">Business Address</p>
                    <p className="text-sm mt-1">{detailVendor.business_address}</p>
                  </div>
                )}
                {canManage && detailVendor.status === 'pending' && (
                  <div className="pt-4 border-t border-border/40 flex justify-end gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        const { updateVendorStatus } = await import('@/app/actions/vendors')
                        toast.promise(updateVendorStatus(detailVendor.id, 'rejected'), {
                          loading: 'Rejecting vendor...',
                          success: () => {
                            setDetailVendor({ ...detailVendor, status: 'rejected' })
                            router.refresh()
                            return 'Vendor rejected'
                          },
                          error: 'Failed to reject vendor'
                        })
                      }}
                    >
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={async () => {
                        const { updateVendorStatus } = await import('@/app/actions/vendors')
                        toast.promise(updateVendorStatus(detailVendor.id, 'active'), {
                          loading: 'Verifying vendor...',
                          success: () => {
                            setDetailVendor({ ...detailVendor, status: 'active' })
                            router.refresh()
                            return 'Vendor verified and active!'
                          },
                          error: 'Failed to verify vendor'
                        })
                      }}
                    >
                      Verify & Approve
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
