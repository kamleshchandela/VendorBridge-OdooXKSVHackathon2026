import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MessageSquareText } from 'lucide-react'

export default async function VendorQuotationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: vendor } = await supabase.from('vendors').select('id').eq('profile_id', user.id).single()
  if (!vendor) redirect('/login')

  const { data: quotations } = await supabase
    .from('quotations')
    .select('*, rfq:rfqs(rfq_number, title, category)')
    .eq('vendor_id', vendor.id)
    .order('created_at', { ascending: false })

  function getStatusColor(status: string) {
    const m: Record<string, string> = {
      draft: 'bg-slate-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      submitted: 'bg-blue-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      accepted: 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      rejected: 'bg-red-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      modified: 'bg-amber-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    }
    return m[status] ?? ''
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Quotations</h1>
        <p className="text-muted-foreground mt-1">{quotations?.length ?? 0} quotations</p>
      </div>
      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-0">
          {!quotations || quotations.length === 0 ? (
            <div className="text-center py-16">
              <MessageSquareText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No quotations submitted yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Quote#</th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">RFQ</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Amount</th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {quotations.map(q => (
                    <tr key={q.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 font-medium text-primary">{q.quotation_number}</td>
                      <td className="py-3 px-4">
                        <p className="font-medium">{q.rfq?.rfq_number}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">{q.rfq?.title}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold">₹{Number(q.grand_total).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant="outline" className={`text-xs ${getStatusColor(q.status)}`}>
                          {q.status.charAt(0).toUpperCase() + q.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right text-muted-foreground text-xs">
                        {new Date(q.created_at).toLocaleDateString('en-IN')}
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
