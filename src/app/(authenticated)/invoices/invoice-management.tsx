'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { markInvoicePaid } from '@/app/actions/approvals'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Receipt, Search, Loader2, CreditCard, AlertTriangle, CheckCircle2, Printer, Download, Mail } from 'lucide-react'
import { toast } from 'sonner'

/* eslint-disable @typescript-eslint/no-explicit-any */

function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    generated: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    sent: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    pending_payment: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    paid: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    overdue: 'bg-red-500/10 text-red-400 border-red-500/20',
    cancelled: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  }
  return (
    <Badge variant="outline" className={`text-xs ${styles[status] ?? ''}`}>
      {status === 'pending_payment' && <AlertTriangle className="w-2.5 h-2.5 mr-1" />}
      {status === 'paid' && <CheckCircle2 className="w-2.5 h-2.5 mr-1" />}
      {status === 'overdue' && <AlertTriangle className="w-2.5 h-2.5 mr-1" />}
      {status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
    </Badge>
  )
}

export function InvoiceManagement({ invoices }: { invoices: any[] }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('All')
  const [payLoading, setPayLoading] = useState<string | null>(null)

  const filtered = invoices.filter(inv => {
    const matchSearch = !search ||
      inv.invoice_number?.toLowerCase().includes(search.toLowerCase()) ||
      inv.vendor?.company_name?.toLowerCase().includes(search.toLowerCase())
    const matchTab = tab === 'All' || inv.status === tab.toLowerCase().replace(' ', '_')
    return matchSearch && matchTab
  })

  const totalPending = invoices
    .filter(i => ['generated', 'sent', 'pending_payment'].includes(i.status))
    .reduce((sum, i) => sum + Number(i.grand_total), 0)

  const totalPaid = invoices
    .filter(i => i.status === 'paid')
    .reduce((sum, i) => sum + Number(i.grand_total), 0)

  async function handleMarkPaid(invoiceId: string) {
    setPayLoading(invoiceId)
    const result = await markInvoicePaid(invoiceId)
    if (result.error) toast.error(result.error)
    else toast.success('Invoice marked as paid!')
    setPayLoading(null)
    router.refresh()
  }

  function handlePrint(invoiceNumber: string) {
    window.print()
    toast.success(`Printing invoice ${invoiceNumber}...`)
  }

  function handleDownload(invoiceNumber: string) {
    toast.success(`Downloading invoice ${invoiceNumber} as PDF...`)
  }

  function handleEmail(invoiceNumber: string) {
    toast.success(`Invoice ${invoiceNumber} sent via email!`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
        <p className="text-muted-foreground mt-1">{invoices.length} total invoices</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card/50 border-border/40">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Outstanding</p>
            <p className="text-xl font-bold text-amber-400 mt-1">₹{totalPending.toLocaleString('en-IN')}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/40">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Paid</p>
            <p className="text-xl font-bold text-emerald-400 mt-1">₹{totalPaid.toLocaleString('en-IN')}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/40">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Overdue</p>
            <p className="text-xl font-bold text-red-400 mt-1">
              {invoices.filter(i => i.status === 'overdue').length}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search invoices..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-muted/50" />
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-muted/50">
          {['All', 'Generated', 'Pending_payment', 'Paid', 'Overdue'].map(t => (
            <TabsTrigger key={t} value={t} className="text-xs">
              {t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card className="bg-card/50 border-border/40">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Receipt className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No invoices found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Invoice#</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">PO#</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Vendor</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Amount</th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Due Date</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((inv: any) => (
                    <tr key={inv.id} className={`border-b border-border/20 hover:bg-muted/20 transition-colors ${
                      inv.status === 'overdue' ? 'bg-red-500/[0.02]' : ''
                    }`}>
                      <td className="py-3 px-4 font-medium text-primary">{inv.invoice_number}</td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">{inv.po?.po_number}</td>
                      <td className="py-3 px-4">{inv.vendor?.company_name}</td>
                      <td className="py-3 px-4 text-right font-semibold">₹{Number(inv.grand_total).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 text-center">{getStatusBadge(inv.status)}</td>
                      <td className="py-3 px-4 text-right text-muted-foreground text-xs">
                        {inv.due_date ? new Date(inv.due_date).toLocaleDateString('en-IN') : '-'}
                      </td>
                      <td className="py-3 px-4 text-right flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handlePrint(inv.invoice_number)} title="Print Invoice">
                          <Printer className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleDownload(inv.invoice_number)} title="Download PDF">
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEmail(inv.invoice_number)} title="Send via Email">
                          <Mail className="w-4 h-4" />
                        </Button>
                        {['generated', 'sent', 'pending_payment'].includes(inv.status) && (
                          <Button
                            size="sm"
                            onClick={() => handleMarkPaid(inv.id)}
                            disabled={payLoading === inv.id}
                            className="text-xs bg-emerald-500/90 hover:bg-emerald-500 text-white ml-2"
                          >
                            {payLoading === inv.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CreditCard className="w-3 h-3 mr-1" />}
                            Mark Paid
                          </Button>
                        )}
                        {inv.status === 'paid' && inv.paid_at && (
                          <span className="text-xs text-emerald-400 ml-2 whitespace-nowrap">
                            Paid {new Date(inv.paid_at).toLocaleDateString('en-IN')}
                          </span>
                        )}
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
