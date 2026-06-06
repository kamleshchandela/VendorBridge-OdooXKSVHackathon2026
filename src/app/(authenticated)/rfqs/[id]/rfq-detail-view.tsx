'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { updateRFQStatus, selectVendorAndApprove } from '@/app/actions/rfqs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import {
  ArrowLeft, Calendar, User, Package, Send, CheckCircle2,
  Star, MessageSquareText, Loader2, AlertTriangle
} from 'lucide-react'
import { toast } from 'sonner'

/* eslint-disable @typescript-eslint/no-explicit-any */

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    draft: 'bg-slate-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    published: 'bg-blue-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    responses_open: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    quotation_closed: 'bg-amber-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    vendor_selected: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    approval_pending: 'bg-orange-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    approved: 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    rejected: 'bg-red-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    po_generated: 'bg-green-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    completed: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
  }
  return (
    <Badge variant="outline" className={`text-xs ${styles[status] ?? ''}`}>
      {status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
    </Badge>
  )
}

export function RfqDetailView({ rfq, userRole }: { rfq: any; userRole: string }) {
  const router = useRouter()
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState('price')
  const [filterRating, setFilterRating] = useState('0')

  const canManage = ['procurement_officer', 'admin', 'manager'].includes(userRole)
  const isPastDeadline = new Date(rfq.deadline) < new Date()
  const hasQuotations = rfq.quotations && rfq.quotations.length > 0
  const submittedQuotations = (rfq.quotations ?? []).filter((q: any) => ['submitted', 'modified'].includes(q.status))

  async function handleStatusChange(newStatus: string) {
    setActionLoading(newStatus)
    const result = await updateRFQStatus(rfq.id, newStatus)
    if (result.error) toast.error(result.error)
    else {
      toast.success(`RFQ status updated to ${newStatus.replace(/_/g, ' ')}`)
      router.refresh()
    }
    setActionLoading(null)
  }

  async function handleSelectAndApprove(quotationId: string, vendorId: string) {
    setActionLoading(quotationId)
    const result = await selectVendorAndApprove(rfq.id, quotationId, vendorId)
    if (result.error) toast.error(result.error)
    else {
      toast.success('Vendor selected and approval request created!')
      router.refresh()
    }
    setActionLoading(null)
  }

  // Sort and filter quotations for comparison
  const processedQuotations = [...(rfq.quotations ?? [])]
    .filter((q: any) => q.status !== 'draft')
    .filter((q: any) => Number(q.vendor?.rating ?? 0) >= Number(filterRating))
    .sort((a: any, b: any) => {
      if (sortBy === 'price') return Number(a.grand_total) - Number(b.grand_total)
      if (sortBy === 'delivery') return (a.delivery_days || 999) - (b.delivery_days || 999)
      if (sortBy === 'rating') return Number(b.vendor?.rating ?? 0) - Number(a.vendor?.rating ?? 0)
      return 0
    })

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Link href="/rfqs">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight">{rfq.rfq_number}</h1>
            {getStatusBadge(rfq.status)}
          </div>
          <p className="text-muted-foreground mt-1">{rfq.title}</p>
        </div>

        {/* Action Buttons */}
        {canManage && (
          <div className="flex items-center gap-2">
            {rfq.status === 'draft' && (
              <Button
                onClick={() => handleStatusChange('published')}
                disabled={!!actionLoading}
                className="bg-primary hover:bg-primary/90"
              >
                {actionLoading === 'published' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                Publish
              </Button>
            )}
            {rfq.status === 'published' && (
              <Button
                onClick={() => handleStatusChange('responses_open')}
                disabled={!!actionLoading}
                variant="outline"
              >
                Open Responses
              </Button>
            )}
            {(rfq.status === 'responses_open' || rfq.status === 'published') && isPastDeadline && (
              <Button
                onClick={() => handleStatusChange('quotation_closed')}
                disabled={!!actionLoading}
                variant="outline"
              >
                Close Quotations
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: RFQ Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Info Card */}
          <Card className="bg-card dark:bg-card/50 border-border/40">
            <CardContent className="p-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <Badge variant="secondary" className="mt-1">{rfq.category}</Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Deadline</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Calendar className="w-3 h-3 text-muted-foreground" />
                    <span className={`text-sm font-medium ${isPastDeadline ? 'text--600 dark:text--400' : ''}`}>
                      {new Date(rfq.deadline).toLocaleDateString('en-IN')}
                    </span>
                    {isPastDeadline && <AlertTriangle className="w-3 h-3 text--600 dark:text--400" />}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created By</p>
                  <div className="flex items-center gap-1 mt-1">
                    <User className="w-3 h-3 text-muted-foreground" />
                    <span className="text-sm">{rfq.creator?.first_name} {rfq.creator?.last_name}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm mt-1">{new Date(rfq.created_at).toLocaleDateString('en-IN')}</p>
                </div>
              </div>
              {rfq.description && (
                <>
                  <Separator className="my-4" />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Description</p>
                    <p className="text-sm">{rfq.description}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Line Items */}
          <Card className="bg-card dark:bg-card/50 border-border/40">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="w-4 h-4 text--600 dark:text--400" />
                Items Required ({rfq.line_items?.length ?? 0})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">#</th>
                    <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Item</th>
                    <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Qty</th>
                    <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {(rfq.line_items ?? []).map((item: any, idx: number) => (
                    <tr key={item.id} className="border-b border-border/20">
                      <td className="py-2.5 px-4 text-muted-foreground">{idx + 1}</td>
                      <td className="py-2.5 px-4 font-medium">{item.item_name}</td>
                      <td className="py-2.5 px-4 text-right">{item.quantity}</td>
                      <td className="py-2.5 px-4 text-muted-foreground">{item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Quotation Comparison */}
          {hasQuotations && (
            <Card className="bg-card dark:bg-card/50 border-border/40">
              <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageSquareText className="w-4 h-4 text-purple-400" />
                  Quotation Comparison ({submittedQuotations.length} received)
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Select value={sortBy} onValueChange={(val) => val && setSortBy(val)}>
                    <SelectTrigger className="w-[130px] bg-muted/50 h-8 text-xs">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="price">Lowest Price</SelectItem>
                      <SelectItem value="delivery">Fastest Delivery</SelectItem>
                      <SelectItem value="rating">Highest Rating</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterRating} onValueChange={(val) => val && setFilterRating(val)}>
                    <SelectTrigger className="w-[120px] bg-muted/50 h-8 text-xs">
                      <SelectValue placeholder="Min Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">All Ratings</SelectItem>
                      <SelectItem value="4">4+ Stars</SelectItem>
                      <SelectItem value="4.5">4.5+ Stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/40">
                      <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Vendor</th>
                      <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Subtotal</th>
                      <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">GST</th>
                      <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Total</th>
                      <th className="text-center py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Delivery</th>
                      <th className="text-center py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Rating</th>
                      <th className="text-center py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Status</th>
                      {canManage && ['published', 'quotation_closed', 'responses_open'].includes(rfq.status) && (
                        <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Action</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {processedQuotations
                      .map((q: any, idx: number) => {
                        const isCheapest = idx === 0
                        return (
                          <tr key={q.id} className={`border-b border-border/20 ${isCheapest ? 'bg-emerald-500/[0.03]' : ''}`}>
                            <td className="py-2.5 px-4">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{q.vendor?.company_name}</span>
                                {isCheapest && <Badge className="bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20 text-[10px]">Best Price</Badge>}
                              </div>
                              <p className="text-xs text-muted-foreground">{q.quotation_number}</p>
                            </td>
                            <td className="py-2.5 px-4 text-right">₹{Number(q.subtotal).toLocaleString('en-IN')}</td>
                            <td className="py-2.5 px-4 text-right text-muted-foreground">{Number(q.gst_percentage)}%</td>
                            <td className="py-2.5 px-4 text-right font-semibold">₹{Number(q.grand_total).toLocaleString('en-IN')}</td>
                            <td className="py-2.5 px-4 text-center">{q.delivery_days ? `${q.delivery_days}d` : '-'}</td>
                            <td className="py-2.5 px-4 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <Star className="w-3 h-3 text--600 dark:text--400 fill-amber-400" />
                                <span className="text-xs">{Number(q.vendor?.rating ?? 0).toFixed(1)}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-4 text-center">{getStatusBadge(q.status)}</td>
                            {canManage && ['published', 'quotation_closed', 'responses_open'].includes(rfq.status) && (
                              <td className="py-2.5 px-4 text-right">
                                {q.status === 'submitted' && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleSelectAndApprove(q.id, q.vendor?.id)}
                                    disabled={!!actionLoading}
                                    className="text-xs bg-primary hover:bg-primary/90"
                                  >
                                    {actionLoading === q.id ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <>
                                        <CheckCircle2 className="w-3 h-3 mr-1" />
                                        Select
                                      </>
                                    )}
                                  </Button>
                                )}
                              </td>
                            )}
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Assigned Vendors */}
        <div className="space-y-6">
          <Card className="bg-card dark:bg-card/50 border-border/40">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text--600 dark:text--400" />
                Assigned Vendors ({rfq.vendor_assignments?.length ?? 0})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {(rfq.vendor_assignments ?? []).length === 0 ? (
                <div className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">No vendors assigned</p>
                </div>
              ) : (
                <div className="divide-y divide-border/20">
                  {((rfq.vendor_assignments ?? []).filter((v: any, i: number, a: any[]) => a.findIndex(t => (t.vendor?.id === v.vendor?.id)) === i)).map((va: any) => (
                    <div key={va.id} className="flex items-center gap-3 p-3 hover:bg-muted/10 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                        {va.vendor?.company_name?.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{va.vendor?.company_name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="secondary" className="text-[10px]">{va.vendor?.category}</Badge>
                          <div className="flex items-center gap-1">
                            <Star className="w-2.5 h-2.5 text--600 dark:text--400 fill-amber-400" />
                            <span className="text-[10px] text-muted-foreground">{Number(va.vendor?.rating ?? 0).toFixed(1)}</span>
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className={`text-[10px] ${
                        va.status === 'submitted' ? 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20' :
                        va.status === 'pending' ? 'bg-amber-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20' :
                        'bg-slate-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20'
                      }`}>
                        {(va.status ?? 'pending').charAt(0).toUpperCase() + (va.status ?? 'pending').slice(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status Timeline */}
          <Card className="bg-card dark:bg-card/50 border-border/40">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-0 pl-2">
                {[
                  { status: 'draft', label: 'Created', active: true },
                  { status: 'published', label: 'Published', active: ['published', 'responses_open', 'quotation_closed', 'vendor_selected', 'approval_pending', 'approved', 'po_generated', 'completed'].includes(rfq.status) },
                  { status: 'responses_open', label: 'Responses Open', active: ['responses_open', 'quotation_closed', 'vendor_selected', 'approval_pending', 'approved', 'po_generated', 'completed'].includes(rfq.status) },
                  { status: 'vendor_selected', label: 'Vendor Selected', active: ['vendor_selected', 'approval_pending', 'approved', 'po_generated', 'completed'].includes(rfq.status) },
                  { status: 'approved', label: 'Approved', active: ['approved', 'po_generated', 'completed'].includes(rfq.status) },
                  { status: 'po_generated', label: 'PO Generated', active: ['po_generated', 'completed'].includes(rfq.status) },
                ].map((step, idx) => (
                  <div key={step.status} className="relative pl-6 pb-6 last:pb-0">
                    {idx < 5 && (
                      <div className={`absolute left-1.5 top-2 bottom-[-8px] w-[2px] ${step.active ? 'bg-primary/50' : 'bg-muted-foreground/20'}`} />
                    )}
                    <div className={`absolute left-0 top-1 w-3.5 h-3.5 rounded-full border-2 bg-background z-10 ${
                      step.active ? 'border-primary bg-primary text-primary' : 'border-muted-foreground/30'
                    }`} />
                    <span className={`text-sm block leading-none pt-0.5 ${step.active ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                      {step.label}
                    </span>
                  </div>
                ))}
                {rfq.status === 'rejected' && (
                  <div className="relative pl-6 pt-6">
                    <div className="absolute left-0 top-6.5 w-3.5 h-3.5 rounded-full border-2 border-red-400 bg-red-400 z-10" />
                    <span className="text-sm text--600 dark:text--400 font-medium block leading-none pt-0.5">Rejected</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
