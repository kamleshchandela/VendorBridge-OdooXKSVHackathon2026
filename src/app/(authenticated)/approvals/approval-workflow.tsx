'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { approveRequest, rejectRequest } from '@/app/actions/approvals'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog'
import {
  CheckCircle2, XCircle, Clock, Loader2, Star, AlertTriangle,
  MessageSquareText, ArrowRight
} from 'lucide-react'
import { toast } from 'sonner'

/* eslint-disable @typescript-eslint/no-explicit-any */

export function ApprovalWorkflow({ approvals, userRole }: { approvals: any[]; userRole: string }) {
  const router = useRouter()
  const [tab, setTab] = useState('All')
  const [actionDialog, setActionDialog] = useState<{ type: 'approve' | 'reject'; id: string } | null>(null)
  const [remarks, setRemarks] = useState('')
  const [loading, setLoading] = useState(false)

  const isManager = userRole === 'manager' || userRole === 'admin'
  const pending = approvals.filter(a => a.status === 'pending').length

  const filtered = approvals.filter(a => {
    if (tab === 'All') return true
    return a.status === tab.toLowerCase()
  })

  async function handleApprove() {
    if (!actionDialog) return
    setLoading(true)
    const result = await approveRequest(actionDialog.id, remarks)
    if (result.error) toast.error(result.error)
    else toast.success('Approved! Purchase Order has been generated.')
    setLoading(false)
    setActionDialog(null)
    setRemarks('')
    router.refresh()
  }

  async function handleReject() {
    if (!actionDialog) return
    if (!remarks.trim()) {
      toast.error('Remarks are required when rejecting')
      return
    }
    setLoading(true)
    const result = await rejectRequest(actionDialog.id, remarks)
    if (result.error) toast.error(result.error)
    else toast.success('Request rejected')
    setLoading(false)
    setActionDialog(null)
    setRemarks('')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Approval Requests</h1>
        {pending > 0 && (
          <Badge className="bg-amber-500/10 text--600 dark:text--400 border border--600/30 dark:border--500/20 animate-pulse-slow">
            {pending} Pending
          </Badge>
        )}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-muted/50">
          {['All', 'Pending', 'Approved', 'Rejected'].map(t => (
            <TabsTrigger key={t} value={t} className="text-xs">{t}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <Card className="bg-card dark:bg-card/50 border-border/40">
            <CardContent className="p-16 text-center">
              <CheckCircle2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No {tab.toLowerCase()} approvals</p>
            </CardContent>
          </Card>
        ) : (
          filtered.map((approval: any) => (
            <Card key={approval.id} className={`bg-card dark:bg-card/50 border-border/40 transition-all hover:shadow-lg ${
              approval.status === 'pending' ? 'border-l-2 border-l-amber-400' : ''
            }`}>
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Left: Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-primary font-medium">{approval.rfq?.rfq_number}</span>
                      <ArrowRight className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold">{approval.vendor?.company_name}</span>
                      <Badge variant="outline" className={
                        approval.status === 'pending' ? 'bg-amber-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20' :
                        approval.status === 'approved' ? 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20' :
                        'bg-red-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20'
                      }>
                        {approval.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                        {approval.status === 'approved' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                        {approval.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                        {approval.status.charAt(0).toUpperCase() + approval.status.slice(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 truncate">{approval.rfq?.title}</p>

                    <div className="flex items-center gap-4 mt-3 flex-wrap">
                      <div>
                        <p className="text-xs text-muted-foreground">Total Amount</p>
                        <p className="text-lg font-bold text-foreground">
                          ₹{Number(approval.quotation?.grand_total ?? 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Delivery</p>
                        <p className="text-sm font-medium">{approval.quotation?.delivery_days ? `${approval.quotation.delivery_days} days` : '-'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Vendor Rating</p>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text--600 dark:text--400 fill-amber-400" />
                          <span className="text-sm font-medium">{Number(approval.vendor?.rating ?? 0).toFixed(1)}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Requested By</p>
                        <p className="text-sm">{approval.requester?.first_name} {approval.requester?.last_name}</p>
                      </div>
                      {approval.decided_at && (
                        <div>
                          <p className="text-xs text-muted-foreground">Decided By</p>
                          <p className="text-sm">{approval.decider?.first_name} {approval.decider?.last_name}</p>
                        </div>
                      )}
                    </div>

                    {approval.remarks && (
                      <div className="mt-3 p-2.5 rounded-lg bg-slate-100 dark:bg-muted/30 border border-border/20">
                        <div className="flex items-center gap-1.5 mb-1">
                          <MessageSquareText className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground font-medium">Remarks</span>
                        </div>
                        <p className="text-sm">{approval.remarks}</p>
                      </div>
                    )}
                  </div>

                  {/* Right: Actions */}
                  {isManager && approval.status === 'pending' && (
                    <div className="flex sm:flex-col gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        onClick={() => setActionDialog({ type: 'approve', id: approval.id })}
                        className="bg-emerald-500/90 hover:bg-emerald-500 text-white"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setActionDialog({ type: 'reject', id: approval.id })}
                        className="border-red-500/30 text--600 dark:text--400 hover:bg-red-500/10"
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1.5" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Action Dialog */}
      <Dialog open={!!actionDialog} onOpenChange={() => { setActionDialog(null); setRemarks('') }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {actionDialog?.type === 'approve' ? (
                <><CheckCircle2 className="w-5 h-5 text--600 dark:text--400" /> Approve Request</>
              ) : (
                <><AlertTriangle className="w-5 h-5 text--600 dark:text--400" /> Reject Request</>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 my-2">
            <p className="text-sm text-muted-foreground">
              {actionDialog?.type === 'approve'
                ? 'This will generate a Purchase Order automatically.'
                : 'Please provide a reason for rejection.'}
            </p>
            <Textarea
              placeholder={actionDialog?.type === 'approve' ? 'Optional remarks...' : 'Reason for rejection (required)...'}
              value={remarks}
              onChange={e => setRemarks(e.target.value)}
              rows={3}
              className="bg-muted/50 resize-none"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setActionDialog(null); setRemarks('') }}>Cancel</Button>
            <Button
              onClick={actionDialog?.type === 'approve' ? handleApprove : handleReject}
              disabled={loading}
              className={actionDialog?.type === 'approve' ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}
            >
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {actionDialog?.type === 'approve' ? 'Approve & Generate PO' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
