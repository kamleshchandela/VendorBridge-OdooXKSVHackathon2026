import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Package } from 'lucide-react'

export default async function VendorPurchaseOrders() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: vendor } = await supabase.from('vendors').select('id').eq('profile_id', user.id).single()
  if (!vendor) redirect('/login')

  const { data: pos } = await supabase
    .from('purchase_orders')
    .select('*, rfq:rfqs(rfq_number, title)')
    .eq('vendor_id', vendor.id)
    .order('generated_at', { ascending: false })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Purchase Orders</h1>
      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-0">
          {!pos || pos.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No purchase orders yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">PO#</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">RFQ</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Amount</th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {pos.map(po => (
                    <tr key={po.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 font-medium text-primary">{po.po_number}</td>
                      <td className="py-3 px-4 text-muted-foreground text-xs">{po.rfq?.rfq_number}</td>
                      <td className="py-3 px-4 text-right font-semibold">₹{Number(po.grand_total).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 text-center"><Badge variant="outline" className="text-xs">{po.status}</Badge></td>
                      <td className="py-3 px-4 text-right text-muted-foreground text-xs">{new Date(po.generated_at).toLocaleDateString('en-IN')}</td>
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
