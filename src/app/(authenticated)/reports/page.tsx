import { createClient } from '@/lib/supabase/server'
import { ReportsView } from './reports-view'

export default async function ReportsPage() {
  const supabase = await createClient()

  // Get monthly PO data
  const { data: pos } = await supabase
    .from('purchase_orders')
    .select('grand_total, generated_at, status')
    .order('generated_at')

  // Get vendor category data
  const { data: vendors } = await supabase
    .from('vendors')
    .select('category, total_spend, total_pos, status')

  // Get invoice data
  const { data: invoices } = await supabase
    .from('invoices')
    .select('grand_total, status, generated_at, paid_at')

  // Get RFQ data
  const { data: rfqs } = await supabase
    .from('rfqs')
    .select('status, category, created_at')

  return (
    <ReportsView
      pos={pos ?? []}
      vendors={vendors ?? []}
      invoices={invoices ?? []}
      rfqs={rfqs ?? []}
    />
  )
}
