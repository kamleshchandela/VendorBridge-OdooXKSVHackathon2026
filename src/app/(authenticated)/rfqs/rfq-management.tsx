'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Search, Plus, FileText, Eye, Calendar } from 'lucide-react'

interface RFQ {
  id: string
  rfq_number: string
  title: string
  category: string
  deadline: string
  status: string
  created_at: string
  creator: { first_name: string; last_name: string } | null
  line_items: { count: number }[]
  vendor_assignments: { count: number }[]
  quotations: { count: number }[]
}

const STATUS_TABS = ['All', 'Draft', 'Published', 'Active', 'Closed', 'Completed']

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
    <Badge variant="outline" className={styles[status] ?? ''}>
      {status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
    </Badge>
  )
}

export function RfqManagement({ rfqs, userRole }: { rfqs: RFQ[]; userRole: string }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const canCreate = userRole === 'procurement_officer' || userRole === 'admin'

  const filtered = useMemo(() => {
    return rfqs.filter((r) => {
      const matchSearch = !search ||
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.rfq_number.toLowerCase().includes(search.toLowerCase())

      let matchStatus = statusFilter === 'All'
      if (statusFilter === 'Draft') matchStatus = r.status === 'draft'
      if (statusFilter === 'Published') matchStatus = r.status === 'published'
      if (statusFilter === 'Active') matchStatus = ['responses_open', 'vendor_selected', 'approval_pending'].includes(r.status)
      if (statusFilter === 'Closed') matchStatus = ['quotation_closed', 'approved', 'rejected'].includes(r.status)
      if (statusFilter === 'Completed') matchStatus = ['po_generated', 'completed'].includes(r.status)

      return matchSearch && matchStatus
    })
  }, [rfqs, search, statusFilter])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">RFQ Management</h1>
          <p className="text-muted-foreground mt-1">{rfqs.length} total RFQs</p>
        </div>
        {canCreate && (
          <Link href="/rfqs/new">
            <Button className="bg-primary hover:bg-primary/90 glow-emerald" id="create-rfq-btn">
              <Plus className="w-4 h-4 mr-2" /> Create RFQ
            </Button>
          </Link>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search RFQs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-muted/50" id="rfq-search" />
      </div>

      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList className="bg-muted/50">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger key={tab} value={tab} className="text-xs">{tab}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No RFQs found</p>
              {canCreate && <p className="text-xs text-muted-foreground/60 mt-1">Create your first RFQ to get started</p>}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">RFQ#</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Title</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Category</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Deadline</th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Vendors</th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Quotes</th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((rfq) => (
                    <tr key={rfq.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 font-medium text-primary">{rfq.rfq_number}</td>
                      <td className="py-3 px-4 font-medium max-w-[200px] truncate">{rfq.title}</td>
                      <td className="py-3 px-4"><Badge variant="secondary" className="text-xs">{rfq.category}</Badge></td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(rfq.deadline).toLocaleDateString('en-IN')}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">{rfq.vendor_assignments?.[0]?.count ?? 0}</td>
                      <td className="py-3 px-4 text-center">{rfq.quotations?.[0]?.count ?? 0}</td>
                      <td className="py-3 px-4 text-center">{getStatusBadge(rfq.status)}</td>
                      <td className="py-3 px-4 text-right">
                        <Link href={`/rfqs/${rfq.id}`}>
                          <Button variant="ghost" size="sm" className="text-xs">
                            <Eye className="w-3 h-3 mr-1" /> View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
