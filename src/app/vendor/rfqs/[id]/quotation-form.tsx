'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { saveQuotationDraft, submitQuotation } from '@/app/actions/quotations'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft, Calendar, Package, Save, Send, Loader2, IndianRupee, AlertTriangle
} from 'lucide-react'
import { toast } from 'sonner'

/* eslint-disable @typescript-eslint/no-explicit-any */

export function QuotationForm({ rfq, vendorId, existingQuotation }: {
  rfq: any; vendorId: string; existingQuotation: any | null
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [gstPercentage, setGstPercentage] = useState(
    existingQuotation ? Number(existingQuotation.gst_percentage) : 18
  )
  const [deliveryDays, setDeliveryDays] = useState(
    existingQuotation?.delivery_days?.toString() ?? ''
  )
  const [paymentTerms, setPaymentTerms] = useState(existingQuotation?.payment_terms ?? '')
  const [warrantyTerms, setWarrantyTerms] = useState(existingQuotation?.warranty_terms ?? '')
  const [notes, setNotes] = useState(existingQuotation?.notes ?? '')

  // Build line items state from RFQ line items + existing quotation data
  const existingPriceMap = new Map(
    existingQuotation?.line_items?.map((li: any) => [li.rfq_line_item_id, li.unit_price]) ?? []
  )

  const [prices, setPrices] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {}
    for (const item of rfq.line_items ?? []) {
      initial[item.id] = Number(existingPriceMap.get(item.id) ?? 0)
    }
    return initial
  })

  const isPastDeadline = new Date(rfq.deadline) < new Date()
  const isSubmitted = existingQuotation?.status === 'submitted'
  const isAccepted = existingQuotation?.status === 'accepted'
  const canEdit = !isPastDeadline && !isSubmitted && !isAccepted

  const subtotal = useMemo(() => {
    return (rfq.line_items ?? []).reduce((sum: number, item: any) => {
      return sum + (item.quantity * (prices[item.id] ?? 0))
    }, 0)
  }, [rfq.line_items, prices])

  const gstAmount = subtotal * (gstPercentage / 100)
  const grandTotal = subtotal + gstAmount

  async function handleSave(submit: boolean) {
    setLoading(true)

    // Validate
    const hasZeroPrice = (rfq.line_items ?? []).some((item: any) => !prices[item.id] || prices[item.id] <= 0)
    if (hasZeroPrice) {
      toast.error('All items must have a price greater than 0')
      setLoading(false)
      return
    }

    const lineItems = (rfq.line_items ?? []).map((item: any) => ({
      rfq_line_item_id: item.id,
      item_name: item.item_name,
      quantity: item.quantity,
      unit: item.unit,
      unit_price: prices[item.id],
    }))

    const result = await saveQuotationDraft({
      rfqId: rfq.id,
      vendorId,
      lineItems,
      deliveryDays: deliveryDays ? parseInt(deliveryDays) : undefined,
      gstPercentage,
      paymentTerms: paymentTerms || undefined,
      warrantyTerms: warrantyTerms || undefined,
      notes: notes || undefined,
    })

    if (result.error) {
      toast.error(result.error)
      setLoading(false)
      return
    }

    if (submit && result.quotationId) {
      const submitResult = await submitQuotation(result.quotationId)
      if (submitResult.error) {
        toast.error(submitResult.error)
        setLoading(false)
        return
      }
      toast.success('Quotation submitted successfully!')
    } else {
      toast.success('Draft saved')
    }

    setLoading(false)
    router.push('/vendor/rfqs')
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/vendor/rfqs">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight">{rfq.rfq_number}</h1>
            <Badge variant="secondary">{rfq.category}</Badge>
            {isPastDeadline && <Badge className="bg-red-500/10 text--600 dark:text--400 border border--600/30 dark:border--500/20">Deadline Passed</Badge>}
            {isSubmitted && <Badge className="bg-emerald-500/10 text--600 dark:text--400 border border--600/30 dark:border--500/20">Submitted</Badge>}
            {isAccepted && <Badge className="bg-green-500/10 text--600 dark:text--400 border border--600/30 dark:border--500/20">Accepted</Badge>}
          </div>
          <p className="text-muted-foreground mt-1">{rfq.title}</p>
        </div>
      </div>

      {/* RFQ Details */}
      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Deadline</p>
              <div className="flex items-center gap-1 mt-1">
                <Calendar className="w-3 h-3 text-muted-foreground" />
                <span className={`text-sm font-medium ${isPastDeadline ? 'text--600 dark:text--400' : ''}`}>
                  {new Date(rfq.deadline).toLocaleDateString('en-IN')}
                </span>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Items</p>
              <p className="text-sm font-medium mt-1">{rfq.line_items?.length ?? 0} line items</p>
            </div>
          </div>
          {rfq.description && (
            <>
              <Separator className="my-3" />
              <p className="text-sm text-muted-foreground">{rfq.description}</p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Pricing Table */}
      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <IndianRupee className="w-4 h-4 text--600 dark:text--400" />
            Your Quotation
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">#</th>
                  <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Item</th>
                  <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Qty</th>
                  <th className="text-left py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Unit</th>
                  <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Unit Price (₹)</th>
                  <th className="text-right py-2.5 px-4 text-xs font-medium text-muted-foreground uppercase">Total</th>
                </tr>
              </thead>
              <tbody>
                {(rfq.line_items ?? [])
                  .sort((a: any, b: any) => a.sort_order - b.sort_order)
                  .map((item: any, idx: number) => (
                    <tr key={item.id} className="border-b border-border/20">
                      <td className="py-2.5 px-4 text-muted-foreground">{idx + 1}</td>
                      <td className="py-2.5 px-4 font-medium">{item.item_name}</td>
                      <td className="py-2.5 px-4 text-right">{item.quantity}</td>
                      <td className="py-2.5 px-4 text-muted-foreground">{item.unit}</td>
                      <td className="py-2.5 px-4 text-right">
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={prices[item.id] || ''}
                          onChange={e => setPrices({ ...prices, [item.id]: Number(e.target.value) })}
                          disabled={!canEdit}
                          className="w-28 h-8 text-right bg-muted/50 inline-block ml-auto"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="py-2.5 px-4 text-right font-medium">
                        ₹{(item.quantity * (prices[item.id] ?? 0)).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-border/40">
                  <td colSpan={5} className="py-2 px-4 text-right text-sm text-muted-foreground">Subtotal</td>
                  <td className="py-2 px-4 text-right font-medium">₹{subtotal.toLocaleString('en-IN')}</td>
                </tr>
                <tr>
                  <td colSpan={5} className="py-2 px-4 text-right text-sm text-muted-foreground">
                    GST (
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={gstPercentage}
                      onChange={e => setGstPercentage(Number(e.target.value))}
                      disabled={!canEdit}
                      className="w-16 h-6 text-center bg-muted/50 inline-block mx-1 text-xs"
                    />
                    %)
                  </td>
                  <td className="py-2 px-4 text-right font-medium">₹{gstAmount.toLocaleString('en-IN')}</td>
                </tr>
                <tr className="border-t-2 border-primary/30">
                  <td colSpan={5} className="py-3 px-4 text-right text-sm font-bold">Grand Total</td>
                  <td className="py-3 px-4 text-right text-lg font-bold text--600 dark:text--400">₹{grandTotal.toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Additional Terms */}
      <Card className="bg-card dark:bg-card/50 border-border/40">
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deliveryDays">Delivery Days</Label>
              <Input
                id="deliveryDays"
                type="number"
                min={1}
                value={deliveryDays}
                onChange={e => setDeliveryDays(e.target.value)}
                disabled={!canEdit}
                placeholder="e.g. 30"
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentTerms">Payment Terms</Label>
              <Input
                id="paymentTerms"
                value={paymentTerms}
                onChange={e => setPaymentTerms(e.target.value)}
                disabled={!canEdit}
                placeholder="e.g. Net 30"
                className="bg-muted/50"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="warrantyTerms">Warranty Terms</Label>
            <Textarea
              id="warrantyTerms"
              value={warrantyTerms}
              onChange={e => setWarrantyTerms(e.target.value)}
              disabled={!canEdit}
              rows={2}
              placeholder="e.g. 1 year manufacturer warranty..."
              className="bg-muted/50 resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              disabled={!canEdit}
              rows={2}
              placeholder="Additional notes..."
              className="bg-muted/50 resize-none"
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      {canEdit && (
        <div className="flex items-center gap-3 pb-8">
          <Button
            variant="outline"
            onClick={() => handleSave(false)}
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save Draft
          </Button>
          <Button
            onClick={() => handleSave(true)}
            disabled={loading}
            className="bg-primary hover:bg-primary/90 glow-emerald"
          >
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
            Submit Quotation
          </Button>
        </div>
      )}

      {(isPastDeadline && !isSubmitted && !isAccepted) && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border--600/30 dark:border--500/20">
          <AlertTriangle className="w-4 h-4 text--600 dark:text--400" />
          <span className="text-sm text--600 dark:text--400">The deadline for this RFQ has passed. Submissions are closed.</span>
        </div>
      )}
    </div>
  )
}
