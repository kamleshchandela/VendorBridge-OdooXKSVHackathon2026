'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function saveQuotationDraft(data: {
  rfqId: string
  vendorId: string
  lineItems: { rfq_line_item_id: string; item_name: string; quantity: number; unit: string; unit_price: number }[]
  deliveryDays?: number
  gstPercentage: number
  paymentTerms?: string
  warrantyTerms?: string
  notes?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const subtotal = data.lineItems.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
  const gstAmount = subtotal * (data.gstPercentage / 100)
  const grandTotal = subtotal + gstAmount

  // Check if quotation already exists
  const { data: existing } = await supabase
    .from('quotations')
    .select('id')
    .eq('rfq_id', data.rfqId)
    .eq('vendor_id', data.vendorId)
    .single()

  let quotationId: string

  if (existing) {
    // Update existing
    const { error } = await supabase
      .from('quotations')
      .update({
        subtotal,
        gst_percentage: data.gstPercentage,
        gst_amount: gstAmount,
        grand_total: grandTotal,
        delivery_days: data.deliveryDays || null,
        payment_terms: data.paymentTerms || null,
        warranty_terms: data.warrantyTerms || null,
        notes: data.notes || null,
        status: 'draft',
      })
      .eq('id', existing.id)

    if (error) return { error: error.message }
    quotationId = existing.id

    // Delete old line items and re-insert
    await supabase.from('quotation_line_items').delete().eq('quotation_id', existing.id)
  } else {
    // Insert new quotation
    const { data: quotation, error } = await supabase
      .from('quotations')
      .insert({
        rfq_id: data.rfqId,
        vendor_id: data.vendorId,
        subtotal,
        gst_percentage: data.gstPercentage,
        gst_amount: gstAmount,
        grand_total: grandTotal,
        delivery_days: data.deliveryDays || null,
        payment_terms: data.paymentTerms || null,
        warranty_terms: data.warrantyTerms || null,
        notes: data.notes || null,
        status: 'draft',
      })
      .select()
      .single()

    if (error) return { error: error.message }
    quotationId = quotation.id
  }

  // Insert line items
  const lineItemsData = data.lineItems.map(item => ({
    quotation_id: quotationId,
    rfq_line_item_id: item.rfq_line_item_id,
    item_name: item.item_name,
    quantity: item.quantity,
    unit: item.unit,
    unit_price: item.unit_price,
  }))

  const { error: liError } = await supabase.from('quotation_line_items').insert(lineItemsData)
  if (liError) return { error: liError.message }

  revalidatePath('/vendor/rfqs')
  return { success: true, quotationId }
}

export async function submitQuotation(quotationId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Get quotation details
  const { data: quotation } = await supabase
    .from('quotations')
    .select('rfq_id, vendor_id, grand_total, quotation_number')
    .eq('id', quotationId)
    .single()

  if (!quotation) return { error: 'Quotation not found' }

  // Check deadline
  const { data: rfq } = await supabase
    .from('rfqs')
    .select('deadline, title')
    .eq('id', quotation.rfq_id)
    .single()

  if (rfq && new Date(rfq.deadline) < new Date()) {
    return { error: 'RFQ deadline has passed. Submission is closed.' }
  }

  // Update quotation
  const { error } = await supabase
    .from('quotations')
    .update({ status: 'submitted', submitted_at: new Date().toISOString() })
    .eq('id', quotationId)

  if (error) return { error: error.message }

  // Update vendor assignment
  await supabase
    .from('rfq_vendor_assignments')
    .update({ status: 'submitted', submitted_at: new Date().toISOString() })
    .eq('rfq_id', quotation.rfq_id)
    .eq('vendor_id', quotation.vendor_id)

  // Log activity
  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'quotation_submitted',
    entity_type: 'quotation',
    entity_id: quotationId,
    title: 'Quotation Submitted',
    description: `Quotation ${quotation.quotation_number} submitted for ₹${Number(quotation.grand_total).toLocaleString('en-IN')}`,
    metadata: { rfq_id: quotation.rfq_id, vendor_id: quotation.vendor_id, grand_total: quotation.grand_total },
  })

  // Notify procurement officers
  const { data: procOfficers } = await supabase
    .from('profiles')
    .select('id')
    .in('role', ['procurement_officer', 'admin'])

  if (procOfficers) {
    const notifications = procOfficers.map(p => ({
      user_id: p.id,
      type: 'quotation_received',
      title: 'New Quotation Received',
      message: `A vendor submitted a quotation for "${rfq?.title}"`,
      entity_type: 'quotation',
      entity_id: quotationId,
    }))
    await supabase.from('notifications').insert(notifications)
  }

  revalidatePath('/vendor/rfqs')
  revalidatePath('/rfqs')
  return { success: true }
}
