import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, MessageSquareText, Package, Receipt, TrendingUp } from 'lucide-react'

export default async function VendorDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: vendor } = await supabase
    .from('vendors')
    .select('id, company_name, status, rating, total_pos, total_spend')
    .eq('profile_id', user?.id ?? '')
    .single()

  if (!vendor) return <p>Loading...</p>

  const [
    { count: assignedRfqs },
    { count: submittedQuotes },
    { count: activePOs },
    { count: pendingInvoices },
  ] = await Promise.all([
    supabase.from('rfq_vendor_assignments').select('*', { count: 'exact', head: true }).eq('vendor_id', vendor.id),
    supabase.from('quotations').select('*', { count: 'exact', head: true }).eq('vendor_id', vendor.id).in('status', ['submitted', 'modified']),
    supabase.from('purchase_orders').select('*', { count: 'exact', head: true }).eq('vendor_id', vendor.id).in('status', ['generated', 'sent', 'accepted']),
    supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('vendor_id', vendor.id).in('status', ['generated', 'sent', 'pending_payment']),
  ])

  const kpis = [
    { title: 'Assigned RFQs', value: assignedRfqs ?? 0, icon: FileText, color: 'blue' },
    { title: 'Submitted Quotes', value: submittedQuotes ?? 0, icon: MessageSquareText, color: 'purple' },
    { title: 'Active POs', value: activePOs ?? 0, icon: Package, color: 'emerald' },
    { title: 'Pending Invoices', value: pendingInvoices ?? 0, icon: Receipt, color: 'amber' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Vendor Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome, <span className="text-foreground font-medium">{vendor.company_name}</span>
          {' · '}
          <Badge variant="outline" className={vendor.status === 'active' ? 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20' : 'bg-amber-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20'}>
            {vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)}
          </Badge>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(kpi => (
          <Card key={kpi.title} className="bg-card dark:bg-card/50 border-border/40">
            <CardContent className="p-5">
              <div className={`w-10 h-10 rounded-lg bg-${kpi.color}-500/10 border border-${kpi.color}-500/20 flex items-center justify-center`}>
                <kpi.icon className={`w-5 h-5 text-${kpi.color}-400`} />
              </div>
              <p className="text-2xl font-bold mt-3">{kpi.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{kpi.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Performance Card */}
      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text--600 dark:text--400" />
            <h2 className="text-lg font-semibold">Your Performance</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div>
              <p className="text-xs text-muted-foreground">Rating</p>
              <p className="text-xl font-bold text--600 dark:text--400">{Number(vendor.rating).toFixed(1)} / 5.0</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total POs</p>
              <p className="text-xl font-bold">{vendor.total_pos}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Spend</p>
              <p className="text-xl font-bold text--600 dark:text--400">₹{Number(vendor.total_spend).toLocaleString('en-IN')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
