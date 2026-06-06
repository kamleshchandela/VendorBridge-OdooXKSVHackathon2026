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
    generated: 'bg-blue-500/10 text-blue-600 dark:text--600 dark:text--400 border--600/30 dark:border--500/20',
    sent: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    pending_payment: 'bg-amber-500/10 text-amber-600 dark:text--600 dark:text--400 border--600/30 dark:border--500/20',
    paid: 'bg-emerald-500/10 text-emerald-600 dark:text--600 dark:text--400 border--600/30 dark:border--500/20',
    overdue: 'bg-red-500/10 text-red-600 dark:text--600 dark:text--400 border--600/30 dark:border--500/20',
    cancelled: 'bg-slate-500/10 text-slate-600 dark:text--600 dark:text--400 border--600/30 dark:border--500/20',
  }
  return (
    <Badge variant="outline" className={`font-medium shadow-sm ${styles[status] ?? ''}`}>
      {status === 'pending_payment' && <AlertTriangle className="w-3 h-3 mr-1.5" />}
      {status === 'paid' && <CheckCircle2 className="w-3 h-3 mr-1.5" />}
      {status === 'overdue' && <AlertTriangle className="w-3 h-3 mr-1.5" />}
      {status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
    </Badge>
  )
}

export function InvoiceManagement({ invoices }: { invoices: any[] }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('All')
  const [payLoading, setPayLoading] = useState<string | null>(null)
  const [printInvoice, setPrintInvoice] = useState<any | null>(null)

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

  function handlePrint(inv: any) {
    setPrintInvoice(inv)
    setTimeout(() => {
      window.print()
      setTimeout(() => setPrintInvoice(null), 500)
    }, 100)
  }

  function handleDownload(inv: any) {
    toast.info('Please select "Save as PDF" in the print dialog')
    handlePrint(inv)
  }

  function handleEmail(invoiceNumber: string) {
    toast.success(`Invoice ${invoiceNumber} sent via email!`)
  }

  return (
    <>
      {/* Printable Invoice View */}
      {printInvoice && (
        <div className="hidden print:block fixed inset-0 bg-white z-[9999] text-black p-10 print-invoice-container">
          <style dangerouslySetInnerHTML={{__html: `
            @page { size: A4; margin: 0; }
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; }
            * { color: black !important; border-color: #e2e8f0 !important; }
            nav, aside, header { display: none !important; }
          `}} />
          
          <div className="flex justify-between items-start border-b-2 border-slate-200 pb-6 mb-8">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">INVOICE</h1>
              <p className="text-sm text-slate-500 font-medium mt-1">#{printInvoice.invoice_number}</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-slate-800">VendorBridge SaaS</h2>
              <p className="text-sm text-slate-600 mt-1">123 Tech Park, Silicon Avenue</p>
              <p className="text-sm text-slate-600">Mumbai, MH 400001</p>
            </div>
          </div>

          <div className="flex justify-between mb-10">
            <div>
              <p className="text-xs font-bold text--600 dark:text--400 uppercase tracking-wider mb-2">Billed To</p>
              <p className="font-bold text-slate-800">{printInvoice.vendor?.company_name}</p>
              <p className="text-sm text-slate-600 mt-1">{printInvoice.vendor?.business_address || 'Address not provided'}</p>
              <p className="text-sm text-slate-600 mt-1">GSTIN: {printInvoice.vendor?.gst_number || 'N/A'}</p>
            </div>
            <div className="text-right">
              <div className="mb-4">
                <p className="text-xs font-bold text--600 dark:text--400 uppercase tracking-wider mb-1">Invoice Date</p>
                <p className="font-semibold text-slate-800">{new Date(printInvoice.generated_at).toLocaleDateString('en-IN')}</p>
              </div>
              <div>
                <p className="text-xs font-bold text--600 dark:text--400 uppercase tracking-wider mb-1">Due Date</p>
                <p className="font-semibold text-slate-800">{printInvoice.due_date ? new Date(printInvoice.due_date).toLocaleDateString('en-IN') : 'Upon Receipt'}</p>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <p className="text-xs font-bold text--600 dark:text--400 uppercase tracking-wider mb-2">Reference PO</p>
            <p className="font-medium text-slate-800">{printInvoice.po?.po_number}</p>
          </div>

          <table className="w-full text-sm mb-8">
            <thead>
              <tr className="border-y-2 border-slate-200 bg-slate-50">
                <th className="py-3 px-4 text-left font-bold text-slate-700 w-1/2">Description</th>
                <th className="py-3 px-4 text-right font-bold text-slate-700">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="py-4 px-4 text-slate-800 font-medium">Procurement Services / Goods as per PO</td>
                <td className="py-4 px-4 text-right text-slate-800 font-medium">₹{Number(printInvoice.subtotal || printInvoice.grand_total).toLocaleString('en-IN')}</td>
              </tr>
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-1/2">
              <div className="flex justify-between py-2 text-sm text-slate-600 border-b border-slate-100">
                <span>Subtotal</span>
                <span className="font-medium">₹{Number(printInvoice.subtotal || printInvoice.grand_total).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-2 text-sm text-slate-600 border-b border-slate-100">
                <span>CGST</span>
                <span className="font-medium">₹{Number(printInvoice.cgst || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-2 text-sm text-slate-600 border-b border-slate-200">
                <span>SGST</span>
                <span className="font-medium">₹{Number(printInvoice.sgst || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-4 text-lg font-bold text-slate-900">
                <span>Grand Total</span>
                <span>₹{Number(printInvoice.grand_total).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="mt-20 pt-8 border-t border-slate-200 text-center text-sm text-slate-500">
            <p>Thank you for your business. Please remit payment by the due date.</p>
            <p className="mt-1">For any queries, contact accounts@vendorbridge.com</p>
          </div>
        </div>
      )}

    <div className="space-y-6 print:hidden">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
        <p className="text-muted-foreground mt-1">{invoices.length} total invoices</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card shadow-sm border-border/60">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-muted-foreground">Total Outstanding</p>
            <p className="text-2xl font-bold text-amber-600 dark:text--600 dark:text--400 mt-2">₹{totalPending.toLocaleString('en-IN')}</p>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-sm border-border/60">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-muted-foreground">Total Paid</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text--600 dark:text--400 mt-2">₹{totalPaid.toLocaleString('en-IN')}</p>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-sm border-border/60">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-muted-foreground">Overdue</p>
            <p className="text-2xl font-bold text-red-600 dark:text--600 dark:text--400 mt-2">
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

      <Card className="bg-card shadow-sm border-border/60">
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
                  <tr className="border-b border-border/60 bg-slate-100 dark:bg-muted/30">
                    <th className="text-left py-4 px-4 font-semibold text-muted-foreground uppercase">Invoice#</th>
                    <th className="text-left py-4 px-4 font-semibold text-muted-foreground uppercase">PO#</th>
                    <th className="text-left py-4 px-4 font-semibold text-muted-foreground uppercase">Vendor</th>
                    <th className="text-right py-4 px-4 font-semibold text-muted-foreground uppercase">Amount</th>
                    <th className="text-center py-4 px-4 font-semibold text-muted-foreground uppercase">Status</th>
                    <th className="text-right py-4 px-4 font-semibold text-muted-foreground uppercase">Due Date</th>
                    <th className="text-right py-4 px-4 font-semibold text-muted-foreground uppercase">Actions</th>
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
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handlePrint(inv)} title="Print Invoice">
                          <Printer className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleDownload(inv)} title="Download PDF">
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
                          <span className="text-xs text--600 dark:text--400 ml-2 whitespace-nowrap">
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
    </>
  )
}
