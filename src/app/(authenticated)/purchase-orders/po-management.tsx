'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { generateInvoice } from '@/app/actions/approvals'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Package, Search, Receipt, Loader2, Eye } from 'lucide-react'
import { toast } from 'sonner'

/* eslint-disable @typescript-eslint/no-explicit-any */

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    generated: 'bg-blue-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    sent: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    accepted: 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    delivered: 'bg-green-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    closed: 'bg-slate-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
  }
  return (
    <Badge variant="outline" className={`text-xs ${styles[status] ?? ''}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}

export function POManagement({ pos }: { pos: any[] }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [genLoading, setGenLoading] = useState<string | null>(null)

  const filtered = pos.filter(po => {
    if (!search) return true
    return po.po_number?.toLowerCase().includes(search.toLowerCase()) ||
      po.vendor?.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      po.rfq?.rfq_number?.toLowerCase().includes(search.toLowerCase())
  })

  async function handleGenInvoice(poId: string) {
    setGenLoading(poId)
    const result = await generateInvoice(poId)
    if (result.error) toast.error(result.error)
    else toast.success('Invoice generated successfully!')
    setGenLoading(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Purchase Orders</h1>
        <p className="text-muted-foreground mt-1">{pos.length} total POs</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search POs..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-muted/50" />
      </div>

      <Card className="bg-card shadow-sm border-border/60">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No purchase orders found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60 bg-slate-100 dark:bg-muted/30">
                    <th className="text-left py-4 px-4 font-semibold text-muted-foreground uppercase">PO#</th>
                    <th className="text-left py-4 px-4 font-semibold text-muted-foreground uppercase">RFQ</th>
                    <th className="text-left py-4 px-4 font-semibold text-muted-foreground uppercase">Vendor</th>
                    <th className="text-right py-4 px-4 font-semibold text-muted-foreground uppercase">Amount</th>
                    <th className="text-center py-4 px-4 font-semibold text-muted-foreground uppercase">Status</th>
                    <th className="text-center py-4 px-4 font-semibold text-muted-foreground uppercase">Invoice</th>
                    <th className="text-right py-4 px-4 font-semibold text-muted-foreground uppercase">Date</th>
                    <th className="text-right py-4 px-4 font-semibold text-muted-foreground uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((po: any) => {
                    const hasInvoice = po.invoice && po.invoice.length > 0
                    return (
                      <tr key={po.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4 font-medium text-primary">{po.po_number}</td>
                        <td className="py-3 px-4 text-muted-foreground text-xs">{po.rfq?.rfq_number}</td>
                        <td className="py-3 px-4">
                          <p className="font-medium">{po.vendor?.company_name}</p>
                          <p className="text-xs text-muted-foreground">{po.vendor?.category}</p>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold">₹{Number(po.grand_total).toLocaleString('en-IN')}</td>
                        <td className="py-3 px-4 text-center">{getStatusBadge(po.status)}</td>
                        <td className="py-3 px-4 text-center">
                          {hasInvoice ? (
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text--600 dark:text--400 border-emerald-200 dark:border--600/30 dark:border--500/20 text-[10px] font-medium">
                              <Receipt className="w-2.5 h-2.5 mr-1" />
                              {po.invoice[0].invoice_number}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right text-muted-foreground text-xs">
                          {new Date(po.generated_at).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {!hasInvoice && (
                            <Button
                              size="sm"
                              onClick={() => handleGenInvoice(po.id)}
                              disabled={genLoading === po.id}
                              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              {genLoading === po.id ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Receipt className="w-3 h-3 mr-1" />}
                              Gen Invoice
                            </Button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
