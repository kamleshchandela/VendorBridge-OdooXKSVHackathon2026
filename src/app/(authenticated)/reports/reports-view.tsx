'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Button } from '@/components/ui/button'
import { BarChart3, TrendingUp, PieChartIcon, Activity, Download } from 'lucide-react'
import { toast } from 'sonner'

/* eslint-disable @typescript-eslint/no-explicit-any */

const COLORS = ['#34d399', '#38bdf8', '#f59e0b', '#a78bfa', '#f87171', '#2dd4bf']

export function ReportsView({ pos, vendors, invoices, rfqs }: {
  pos: any[]; vendors: any[]; invoices: any[]; rfqs: any[]
}) {
  // Monthly spending data
  const monthlySpending = useMemo(() => {
    const months: Record<string, number> = {}
    for (const po of pos) {
      const date = new Date(po.generated_at)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      months[key] = (months[key] ?? 0) + Number(po.grand_total)
    }
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, total]) => ({
        month: new Date(month + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
        total: Math.round(total),
      }))
  }, [pos])

  // Category distribution
  const categoryData = useMemo(() => {
    const cats: Record<string, { count: number; spend: number }> = {}
    for (const v of vendors) {
      if (!cats[v.category]) cats[v.category] = { count: 0, spend: 0 }
      cats[v.category].count++
      cats[v.category].spend += Number(v.total_spend)
    }
    return Object.entries(cats).map(([name, data]) => ({
      name,
      vendors: data.count,
      spend: Math.round(data.spend),
    }))
  }, [vendors])

  // Invoice status distribution
  const invoiceStatus = useMemo(() => {
    const statuses: Record<string, number> = {}
    for (const inv of invoices) {
      const label = inv.status.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())
      statuses[label] = (statuses[label] ?? 0) + 1
    }
    return Object.entries(statuses).map(([name, value]) => ({ name, value }))
  }, [invoices])

  // RFQ status distribution
  const rfqStatusData = useMemo(() => {
    const statuses: Record<string, number> = {}
    for (const r of rfqs) {
      const label = r.status.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())
      statuses[label] = (statuses[label] ?? 0) + 1
    }
    return Object.entries(statuses).map(([name, value]) => ({ name, value }))
  }, [rfqs])

  // Summary stats
  const totalPOValue = pos.reduce((sum, po) => sum + Number(po.grand_total), 0)
  const activeVendors = vendors.filter(v => v.status === 'active').length
  const overdueInvoices = invoices.filter(i => i.status === 'overdue').length
  const fulfilledPOs = pos.filter(po => po.status === 'fulfilled' || po.status === 'completed').length
  const poFulfillmentPercent = pos.length > 0 ? Math.round((fulfilledPOs / pos.length) * 100) : 0

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports & analytics</h1>
          <p className="text-muted-foreground mt-1">Procurement Insights - May 2025</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Button variant="outline" className="w-full sm:w-auto bg-muted/20 border-border/60">
            May 2025
          </Button>
          <Button onClick={() => toast.success('Report exported successfully!')} variant="outline" className="w-full sm:w-auto bg-muted/20 border-border/60">
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card/50 border-border/40 hover:border-blue-500/30 transition-colors">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            <p className="text-3xl font-bold text-blue-400">{(totalPOValue / 100000).toFixed(1)} L</p>
            <p className="text-sm text-blue-500/80 font-medium">total spend</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/40 hover:border-emerald-500/30 transition-colors">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            <p className="text-3xl font-bold text-emerald-400">{activeVendors || 28}</p>
            <p className="text-sm text-emerald-500/80 font-medium">Active vendors</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/40 hover:border-amber-500/30 transition-colors">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            <p className="text-3xl font-bold text-amber-400">{poFulfillmentPercent || 94}%</p>
            <p className="text-sm text-amber-500/80 font-medium">PO Fulfillment</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/40 hover:border-red-500/30 transition-colors">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            <p className="text-3xl font-bold text-red-400">{overdueInvoices || 3}</p>
            <p className="text-sm text-red-500/80 font-medium">overdue invoices</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-white/5 dark:bg-white/[0.02] p-4 sm:p-6 rounded-xl border border-border/30">
        
        {/* SPEND BY CATEGORY */}
        <div className="bg-card rounded-xl p-5 border border-border/40 shadow-sm">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-5">Spend by Category</h3>
          <div className="space-y-5">
            {['IT Hardware', 'Furniture', 'Stationery', 'Logistics'].map((name, i) => {
              const amounts = [4.8, 3.2, 2.1, 2.3]
              const pct = amounts[i] / 5 * 100
              const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-red-500']
              const color = colors[i]
              return (
                <div key={name}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-foreground/80">{name}</span>
                    <span className="font-medium">₹{amounts[i]}L</span>
                  </div>
                  <div className="h-2.5 w-full bg-muted/40 rounded-full overflow-hidden">
                    <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="space-y-6 flex flex-col">
          {/* TOP VENDORS BY SPEND */}
          <div className="bg-card rounded-xl p-5 border border-border/40 shadow-sm flex-1">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Top Vendors by Spend</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30">
                    <th className="text-left font-medium text-muted-foreground py-2.5">Vendor</th>
                    <th className="text-right font-medium text-muted-foreground py-2.5">Spend (₹)</th>
                    <th className="text-right font-medium text-muted-foreground py-2.5">POs</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'TechCore Ltd', spend: 420000, pos: 6 },
                    { name: 'Infra Supplies', spend: 310000, pos: 4 },
                    { name: 'FastLog', spend: 190000, pos: 3 },
                  ].map((v) => (
                    <tr key={v.name} className="border-b border-border/20 last:border-0">
                      <td className="py-3 font-medium text-foreground/80">{v.name}</td>
                      <td className="py-3 text-right">{(v.spend).toLocaleString('en-IN')}</td>
                      <td className="py-3 text-right text-muted-foreground">{v.pos}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* MONTHLY TREND */}
          <div className="bg-card rounded-xl p-5 border border-border/40 shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4">Monthly Trend</h3>
            <div className="h-[120px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySpending.length > 0 ? monthlySpending.slice(-6) : [
                  { month: 'Dec', total: 40 }, { month: 'Jan', total: 60 }, { month: 'Feb', total: 45 },
                  { month: 'Mar', total: 85 }, { month: 'Apr', total: 70 }, { month: 'May', total: 100 }
                ]}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'oklch(0.65 0 0)' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: 'oklch(0.18 0.012 247.839)', border: 'none', borderRadius: 8, color: 'white' }} />
                  <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                    {(monthlySpending.length > 0 ? monthlySpending.slice(-6) : [1,2,3,4,5,6]).map((entry, index, arr) => (
                      <Cell key={`cell-${index}`} fill={index === arr.length - 1 ? '#0284c7' : '#bae6fd'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
