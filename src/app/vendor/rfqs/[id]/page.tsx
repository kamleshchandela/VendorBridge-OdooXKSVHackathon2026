import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { QuotationForm } from './quotation-form'

export default async function VendorRfqDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: vendor } = await supabase
    .from('vendors')
    .select('id')
    .eq('profile_id', user.id)
    .single()

  if (!vendor) redirect('/login')

  // Get RFQ with line items
  const { data: rfq } = await supabase
    .from('rfqs')
    .select(`
      *,
      line_items:rfq_line_items(id, item_name, quantity, unit, description, sort_order)
    `)
    .eq('id', id)
    .single()

  if (!rfq) notFound()

  // Get existing quotation if any
  const { data: existingQuotation } = await supabase
    .from('quotations')
    .select(`
      *,
      line_items:quotation_line_items(rfq_line_item_id, item_name, quantity, unit, unit_price)
    `)
    .eq('rfq_id', id)
    .eq('vendor_id', vendor.id)
    .single()

  return (
    <QuotationForm
      rfq={rfq}
      vendorId={vendor.id}
      existingQuotation={existingQuotation}
    />
  )
}
