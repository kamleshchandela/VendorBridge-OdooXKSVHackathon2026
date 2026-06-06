import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import {
  FileText, Clock, Package, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Plus, Users, Receipt,
  TrendingUp
} from 'lucide-react'

async function getDashboardData() {
  const supabase = await createClient()

  const [
    { count: activeRfqs },
    { count: pendingApprovals },
    { data: poData },
    { count: overdueInvoices },
    { data: recentPOs },
    { data: profile },
  ] = await Promise.all([
    supabase.from('rfqs').select('*', { count: 'exact', head: true }).in('status', ['published', 'responses_open', 'vendor_selected', 'approval_pending']),
    supabase.from('approvals').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('purchase_orders').select('grand_total').gte('generated_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
    supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('status', 'overdue'),
    supabase.from('purchase_orders').select(`
      id, po_number, grand_total, status, generated_at,
      vendor:vendors(company_name)
    `).order('generated_at', { ascending: false }).limit(5),
    supabase.from('profiles').select('first_name, role').eq('id', (await supabase.auth.getUser()).data.user?.id ?? '').single(),
  ])

  const monthlyPOValue = poData?.reduce((sum, po) => sum + (Number(po.grand_total) || 0), 0) ?? 0

  return {
    activeRfqs: activeRfqs ?? 0,
    pendingApprovals: pendingApprovals ?? 0,
    monthlyPOValue,
    overdueInvoices: overdueInvoices ?? 0,
    recentPOs: recentPOs ?? [],
    profile,
  }
}

function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`
  return `₹${amount.toLocaleString('en-IN')}`
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    generated: 'bg-blue-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    sent: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    accepted: 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    delivered: 'bg-green-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
    closed: 'bg-slate-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
  }
  return colors[status] ?? 'bg-slate-100 dark:bg-muted text-muted-foreground'
}

export default async function DashboardPage() {
  const data = await getDashboardData()
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  const kpiCards = [
    {
      title: 'Active RFQs',
      value: data.activeRfqs,
      icon: FileText,
      color: 'text--600 dark:text--400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border--600/30 dark:border--500/20',
      trend: '+12%',
      trendUp: true,
    },
    {
      title: 'Pending Approvals',
      value: data.pendingApprovals,
      icon: Clock,
      color: 'text--600 dark:text--400',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border--600/30 dark:border--500/20',
      trend: '-5%',
      trendUp: false,
    },
    {
      title: 'PO Value (Month)',
      value: formatCurrency(data.monthlyPOValue),
      icon: Package,
      color: 'text--600 dark:text--400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border--600/30 dark:border--500/20',
      trend: '+18%',
      trendUp: true,
    },
    {
      title: 'Overdue Invoices',
      value: data.overdueInvoices,
      icon: AlertTriangle,
      color: 'text--600 dark:text--400',
      bgColor: 'bg-red-500/10',
      borderColor: 'border--600/30 dark:border--500/20',
      trend: '+2',
      trendUp: false,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, <span className="text-foreground font-medium">{data.profile?.first_name}</span> · Today&apos;s Overview | {today}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.title} className="bg-card dark:bg-card/50 border-border/40 hover:border-border/60 transition-all duration-300 hover:shadow-lg group">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-lg ${kpi.bgColor} border ${kpi.borderColor} flex items-center justify-center`}>
                  <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium ${kpi.trendUp ? 'text--600 dark:text--400' : 'text--600 dark:text--400'}`}>
                  {kpi.trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {kpi.trend}
                </div>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-bold tracking-tight">{kpi.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{kpi.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Purchase Orders */}
      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text--600 dark:text--400" />
              <h2 className="text-lg font-semibold">Recent Purchase Orders</h2>
            </div>
            <Link href="/purchase-orders">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                View All <ArrowUpRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>

          {data.recentPOs.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No purchase orders yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">POs will appear here once approvals are processed</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">PO#</th>
                    <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Vendor</th>
                    <th className="text-right py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Amount</th>
                    <th className="text-center py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="text-right py-3 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentPOs.map((po: Record<string, unknown>) => (
                    <tr key={po.id as string} className="border-b border-border/20 hover:bg-slate-100 dark:bg-muted/30 transition-colors">
                      <td className="py-3 px-2 font-medium text-primary">{po.po_number as string}</td>
                      <td className="py-3 px-2 text-foreground">{(po.vendor as Record<string, string>)?.company_name ?? '-'}</td>
                      <td className="py-3 px-2 text-right font-medium">₹{Number(po.grand_total).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-2 text-center">
                        <Badge variant="outline" className={`text-xs ${getStatusColor(po.status as string)}`}>
                          {(po.status as string)?.charAt(0).toUpperCase() + (po.status as string)?.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-right text-muted-foreground text-xs">
                        {new Date(po.generated_at as string).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'New RFQ', href: '/rfqs/new', icon: Plus, desc: 'Create a request for quotation', color: 'emerald' },
          { label: 'Add Vendor', href: '/vendors', icon: Users, desc: 'Register a new vendor', color: 'blue' },
          { label: 'View Invoices', href: '/invoices', icon: Receipt, desc: 'Manage all invoices', color: 'amber' },
        ].map((action) => (
          <Link key={action.label} href={action.href}>
            <Card className="bg-card dark:bg-card/50 border-border/40 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 cursor-pointer group">
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`w-11 h-11 rounded-lg bg-${action.color}-500/10 border border-${action.color}-500/20 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <action.icon className={`w-5 h-5 text-${action.color}-400`} />
                </div>
                <div>
                  <p className="font-medium text-sm">{action.label}</p>
                  <p className="text-xs text-muted-foreground">{action.desc}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 ml-auto text-muted-foreground group-hover:text-primary transition-colors" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
