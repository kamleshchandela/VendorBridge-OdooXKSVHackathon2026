import { createClient } from '@/lib/supabase/server'
import { InvoiceManagement } from './invoice-management'

export default async function InvoicesPage() {
  const supabase = await createClient()

  const { data: invoices } = await supabase
    .from('invoices')
    .select(`
      *,
      vendor:vendors(company_name, category),
      po:purchase_orders(po_number, rfq:rfqs(rfq_number, title))
    `)
    .order('generated_at', { ascending: false })

  return <InvoiceManagement invoices={invoices ?? []} />
}
