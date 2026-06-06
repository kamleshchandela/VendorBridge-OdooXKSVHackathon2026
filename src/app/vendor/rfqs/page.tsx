import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, Calendar, Eye, MessageSquareText } from 'lucide-react'

export default async function VendorRFQs() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: vendor } = await supabase
    .from('vendors')
    .select('id')
    .eq('profile_id', user.id)
    .single()

  if (!vendor) redirect('/login')

  const { data: assignments } = await supabase
    .from('rfq_vendor_assignments')
    .select(`
      *,
      rfq:rfqs(
        id, rfq_number, title, category, deadline, status, description,
        line_items:rfq_line_items(id, item_name, quantity, unit)
      )
    `)
    .eq('vendor_id', vendor.id)
    .order('invited_at', { ascending: false })

  // Check existing quotations
  const { data: quotations } = await supabase
    .from('quotations')
    .select('rfq_id, id, status, quotation_number')
    .eq('vendor_id', vendor.id)

  const quotationMap = new Map(quotations?.map(q => [q.rfq_id, q]) ?? [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Assigned RFQs</h1>
        <p className="text-muted-foreground mt-1">{assignments?.length ?? 0} RFQs assigned to you</p>
      </div>

      {!assignments || assignments.length === 0 ? (
        <Card className="bg-card dark:bg-card/50 border-border/40">
          <CardContent className="p-16 text-center">
            <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No RFQs assigned yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment: Record<string, unknown>) => {
            const rfq = assignment.rfq as Record<string, unknown>
            if (!rfq) return null
            const quotation = quotationMap.get(rfq.id as string)
            const isPastDeadline = new Date(rfq.deadline as string) < new Date()
            const canQuote = !isPastDeadline && ['published', 'responses_open'].includes(rfq.status as string)

            return (
              <Card key={assignment.id as string} className="bg-card dark:bg-card/50 border-border/40 hover:shadow-lg transition-all">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-primary font-medium">{rfq.rfq_number as string}</span>
                        <Badge variant="secondary" className="text-xs">{rfq.category as string}</Badge>
                        {isPastDeadline && <Badge className="bg-red-500/10 text--600 dark:text--400 border border--600/30 dark:border--500/20 text-[10px]">Deadline Passed</Badge>}
                      </div>
                      <h3 className="font-semibold mt-1">{rfq.title as string}</h3>
                      {(rfq.description as string) && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{rfq.description as string}</p>}

                      <div className="flex items-center gap-4 mt-3 flex-wrap">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          Deadline: {new Date(rfq.deadline as string).toLocaleDateString('en-IN')}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {(rfq.line_items as unknown[])?.length ?? 0} items
                        </div>
                      </div>

                      {/* Line Items */}
                      <div className="mt-3 flex gap-2 flex-wrap">
                        {((rfq.line_items as Array<{item_name: string; quantity: number; unit: string}>) ?? []).slice(0, 4).map((item, idx) => (
                          <Badge key={idx} variant="outline" className="text-[10px] bg-slate-100 dark:bg-muted/30">
                            {item.item_name} ({item.quantity} {item.unit})
                          </Badge>
                        ))}
                        {((rfq.line_items as unknown[]) ?? []).length > 4 && (
                          <Badge variant="outline" className="text-[10px] bg-slate-100 dark:bg-muted/30">
                            +{((rfq.line_items as unknown[]).length - 4)} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center gap-2 flex-shrink-0">
                      {quotation ? (
                        <>
                          <Badge variant="outline" className={
                            quotation.status === 'submitted' ? 'bg-emerald-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20' :
                            quotation.status === 'draft' ? 'bg-slate-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20' :
                            quotation.status === 'accepted' ? 'bg-green-500/10 text--600 dark:text--400 border--600/30 dark:border--500/20' :
                            'bg-slate-100 dark:bg-muted text-muted-foreground'
                          }>
                            <MessageSquareText className="w-3 h-3 mr-1" />
                            {quotation.status.charAt(0).toUpperCase() + quotation.status.slice(1)}
                          </Badge>
                          <Link href={`/vendor/rfqs/${rfq.id}`}>
                            <Button variant="outline" size="sm" className="text-xs">
                              <Eye className="w-3 h-3 mr-1" /> View
                            </Button>
                          </Link>
                        </>
                      ) : canQuote ? (
                        <Link href={`/vendor/rfqs/${rfq.id}`}>
                          <Button size="sm" className="bg-primary hover:bg-primary/90 text-xs">
                            <MessageSquareText className="w-3 h-3 mr-1" /> Submit Quote
                          </Button>
                        </Link>
                      ) : (
                        <Link href={`/vendor/rfqs/${rfq.id}`}>
                          <Button variant="outline" size="sm" className="text-xs">
                            <Eye className="w-3 h-3 mr-1" /> View
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
