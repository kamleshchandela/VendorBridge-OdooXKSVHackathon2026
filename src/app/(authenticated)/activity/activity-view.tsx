'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Activity } from 'lucide-react'

/* eslint-disable @typescript-eslint/no-explicit-any */

export function ActivityView({ logs }: { logs: any[] }) {
  const [tab, setTab] = useState('All')

  function getActionIcon(action: string) {
    if (action.startsWith('rfq_')) return '📋'
    if (action.startsWith('quotation_')) return '💬'
    if (action.startsWith('approval_')) return '✅'
    if (action.startsWith('po_')) return '📦'
    if (action.startsWith('invoice_')) return '🧾'
    if (action.startsWith('vendor_')) return '👤'
    return '📝'
  }

  function getEntityColor(type: string) {
    const colors: Record<string, string> = {
      rfq: 'bg-blue-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      quotation: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      approval: 'bg-amber-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      po: 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20',
      invoice: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      vendor: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    }
    return colors[type] ?? ''
  }

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  const filteredLogs = logs.filter(log => {
    if (tab === 'All') return true
    if (tab === 'RFQ') return log.entity_type === 'rfq' || log.entity_type === 'quotation'
    if (tab === 'Approvals') return log.entity_type === 'approval' || log.entity_type === 'po'
    if (tab === 'Invoices') return log.entity_type === 'invoice'
    if (tab === 'Vendors') return log.entity_type === 'vendor'
    return true
  })

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Activity & Logs</h1>
        <p className="text-muted-foreground mt-1">Procurement audit trail</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-muted/50 border border-border/40">
          {['All', 'RFQ', 'Approvals', 'Invoices', 'Vendors'].map(t => (
            <TabsTrigger key={t} value={t} className="text-xs px-6 rounded-md">
              {t}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-0">
          {!filteredLogs || filteredLogs.length === 0 ? (
            <div className="text-center py-16">
              <Activity className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No {tab.toLowerCase()} activity found</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Actions will be logged as you use the platform</p>
            </div>
          ) : (
            <div className="divide-y divide-border/20">
              {filteredLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-4 p-4 hover:bg-muted/10 transition-colors">
                  <div className="w-10 h-10 rounded-full border border-border/60 bg-muted/20 flex items-center justify-center flex-shrink-0 text-xl">
                    {getActionIcon(log.action)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{log.title}</p>
                    {log.description && <p className="text-xs text-muted-foreground mt-0.5">{log.description}</p>}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className={`text-[10px] ${getEntityColor(log.entity_type)}`}>
                        {log.entity_type.toUpperCase()}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        by {log.actor?.first_name} {log.actor?.last_name}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap bg-slate-100 dark:bg-muted/30 px-2 py-1 rounded-md">
                    {timeAgo(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
