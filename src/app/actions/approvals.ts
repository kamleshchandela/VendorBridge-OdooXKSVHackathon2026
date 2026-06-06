'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function approveRequest(approvalId: string, remarks?: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Get approval
  const { data: approval } = await supabase
    .from('approvals')
    .select('rfq_id, quotation_id, vendor_id, status')
    .eq('id', approvalId)
    .single()

  if (!approval) return { error: 'Approval not found' }
  if (approval.status !== 'pending') return { error: 'This approval has already been decided.' }

  // Update approval
  const { error } = await supabase
    .from('approvals')
    .update({
      status: 'approved',
      decided_by: user.id,
      decided_at: new Date().toISOString(),
      remarks: remarks || null,
    })
    .eq('id', approvalId)

  if (error) return { error: error.message }

  // Update RFQ status
  await supabase.from('rfqs').update({ status: 'approved' }).eq('id', approval.rfq_id)

  // Auto-generate PO
  const poResult = await generatePurchaseOrder(approval.rfq_id, approval.quotation_id, approval.vendor_id, approvalId, user.id)

  // Log activity
  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'approval_approved',
    entity_type: 'approval',
    entity_id: approvalId,
    title: 'Approval Approved',
    description: `Procurement request approved${remarks ? `: "${remarks}"` : ''}`,
    metadata: { rfq_id: approval.rfq_id },
  })

  // Notify procurement officers
  const { data: procOfficers } = await supabase
    .from('profiles')
    .select('id')
    .in('role', ['procurement_officer', 'admin'])

  if (procOfficers) {
    const notifications = procOfficers.map(p => ({
      user_id: p.id,
      type: 'approval_approved',
      title: 'Approval Approved',
      message: `Your procurement request has been approved`,
      entity_type: 'approval',
      entity_id: approvalId,
    }))
    await supabase.from('notifications').insert(notifications)
  }

  revalidatePath('/approvals')
  revalidatePath('/purchase-orders')
  return { success: true, poId: poResult?.poId }
}

export async function rejectRequest(approvalId: string, remarks: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  if (!remarks || remarks.trim().length === 0) {
    return { error: 'Remarks are required when rejecting' }
  }

  const { data: approval } = await supabase
    .from('approvals')
    .select('rfq_id, status')
    .eq('id', approvalId)
    .single()

  if (!approval) return { error: 'Approval not found' }
  if (approval.status !== 'pending') return { error: 'This approval has already been decided.' }

  const { error } = await supabase
    .from('approvals')
    .update({
      status: 'rejected',
      decided_by: user.id,
      decided_at: new Date().toISOString(),
      remarks,
    })
    .eq('id', approvalId)

  if (error) return { error: error.message }

  await supabase.from('rfqs').update({ status: 'rejected' }).eq('id', approval.rfq_id)

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'approval_rejected',
    entity_type: 'approval',
    entity_id: approvalId,
    title: 'Approval Rejected',
    description: `Procurement request rejected: "${remarks}"`,
    metadata: { rfq_id: approval.rfq_id },
  })

  revalidatePath('/approvals')
  return { success: true }
}

async function generatePurchaseOrder(rfqId: string, quotationId: string, vendorId: string, approvalId: string, userId: string) {
  const supabase = await createClient()

  // Get quotation details
  const { data: quotation } = await supabase
    .from('quotations')
    .select('subtotal, grand_total, delivery_days')
    .eq('id', quotationId)
    .single()

  if (!quotation) return null

  const subtotal = Number(quotation.subtotal)
  const cgst = subtotal * 0.09
  const sgst = subtotal * 0.09
  const grandTotal = subtotal + cgst + sgst

  const expectedDelivery = quotation.delivery_days
    ? new Date(Date.now() + quotation.delivery_days * 86400000).toISOString().split('T')[0]
    : null

  const { data: po, error } = await supabase
    .from('purchase_orders')
    .insert({
      rfq_id: rfqId,
      quotation_id: quotationId,
      vendor_id: vendorId,
      approval_id: approvalId,
      subtotal,
      cgst,
      sgst,
      grand_total: grandTotal,
      expected_delivery: expectedDelivery,
      generated_by: userId,
    })
    .select()
    .single()

  if (error) return null

  // Update RFQ to po_generated
  await supabase.from('rfqs').update({ status: 'po_generated' }).eq('id', rfqId)

  // Update vendor stats
  try {
    await supabase.rpc('increment_vendor_pos', { vendor_uuid: vendorId })
  } catch (err) {
    console.error('Failed to increment vendor PO count:', err)
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor_id: userId,
    action: 'po_generated',
    entity_type: 'po',
    entity_id: po.id,
    title: 'Purchase Order Generated',
    description: `PO ${po.po_number} generated for ₹${grandTotal.toLocaleString('en-IN')}`,
    metadata: { rfq_id: rfqId, vendor_id: vendorId, grand_total: grandTotal },
  })

  // Notify vendor
  const { data: vendor } = await supabase
    .from('vendors')
    .select('profile_id')
    .eq('id', vendorId)
    .single()

  if (vendor?.profile_id) {
    await supabase.from('notifications').insert({
      user_id: vendor.profile_id,
      type: 'po_generated',
      title: 'New Purchase Order',
      message: `PO ${po.po_number} has been issued to you`,
      entity_type: 'po',
      entity_id: po.id,
    })
  }

  return { poId: po.id, poNumber: po.po_number }
}

export async function generateInvoice(poId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Check if invoice already exists
  const { data: existing } = await supabase
    .from('invoices')
    .select('id')
    .eq('po_id', poId)
    .single()

  if (existing) return { error: 'Invoice already exists for this PO' }

  const { data: po } = await supabase
    .from('purchase_orders')
    .select('subtotal, cgst, sgst, grand_total, vendor_id')
    .eq('id', poId)
    .single()

  if (!po) return { error: 'Purchase order not found' }

  const dueDate = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]

  const { data: invoice, error } = await supabase
    .from('invoices')
    .insert({
      po_id: poId,
      vendor_id: po.vendor_id,
      subtotal: po.subtotal,
      cgst: po.cgst,
      sgst: po.sgst,
      grand_total: po.grand_total,
      due_date: dueDate,
      generated_by: user.id,
    })
    .select()
    .single()

  if (error) return { error: error.message }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'invoice_generated',
    entity_type: 'invoice',
    entity_id: invoice.id,
    title: 'Invoice Generated',
    description: `Invoice ${invoice.invoice_number} generated for ₹${Number(po.grand_total).toLocaleString('en-IN')}`,
    metadata: { po_id: poId, vendor_id: po.vendor_id },
  })

  revalidatePath('/invoices')
  revalidatePath(`/purchase-orders/${poId}`)
  return { success: true, invoiceId: invoice.id }
}

export async function markInvoicePaid(invoiceId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data: invoice } = await supabase
    .from('invoices')
    .select('vendor_id, grand_total, invoice_number')
    .eq('id', invoiceId)
    .single()

  if (!invoice) return { error: 'Invoice not found' }

  const { error } = await supabase
    .from('invoices')
    .update({ status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', invoiceId)

  if (error) return { error: error.message }

  // Update vendor total_spend
  const { data: vendor } = await supabase
    .from('vendors')
    .select('total_spend')
    .eq('id', invoice.vendor_id)
    .single()

  if (vendor) {
    await supabase
      .from('vendors')
      .update({ total_spend: Number(vendor.total_spend) + Number(invoice.grand_total) })
      .eq('id', invoice.vendor_id)
  }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'invoice_paid',
    entity_type: 'invoice',
    entity_id: invoiceId,
    title: 'Invoice Paid',
    description: `Invoice ${invoice.invoice_number} marked as paid - ₹${Number(invoice.grand_total).toLocaleString('en-IN')}`,
    metadata: { vendor_id: invoice.vendor_id, grand_total: invoice.grand_total },
  })

  revalidatePath('/invoices')
  return { success: true }
}
