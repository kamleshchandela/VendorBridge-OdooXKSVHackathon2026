import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Receipt } from 'lucide-react'

export default async function VendorInvoices() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: vendor } = await supabase.from('vendors').select('id').eq('profile_id', user.id).single()
  if (!vendor) redirect('/login')

  const { data: invoices } = await supabase
    .from('invoices')
    .select('*, po:purchase_orders(po_number)')
    .eq('vendor_id', vendor.id)
    .order('generated_at', { ascending: false })

  function getStatusColor(status: string) {
    const m: Record<string, string> = {
      generated: 'bg-blue-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      paid: 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      overdue: 'bg-red-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      pending_payment: 'bg-amber-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    }
    return m[status] ?? ''
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-0">
          {!invoices || invoices.length === 0 ? (
            <div className="text-center py-16">
              <Receipt className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No invoices yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Invoice#</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">PO#</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Amount</th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map(inv => (
                    <tr key={inv.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 font-medium text-primary">{inv.invoice_number}</td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">{inv.po?.po_number}</td>
                      <td className="py-3 px-4 text-right font-semibold">₹{Number(inv.grand_total).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant="outline" className={`text-xs ${getStatusColor(inv.status)}`}>
                          {inv.status.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right text-muted-foreground text-xs">
                        {inv.due_date ? new Date(inv.due_date).toLocaleDateString('en-IN') : '-'}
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
