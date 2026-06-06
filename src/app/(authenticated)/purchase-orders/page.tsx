import { createClient } from '@/lib/supabase/server'
import { POManagement } from './po-management'

export default async function PurchaseOrdersPage() {
  const supabase = await createClient()

  const { data: pos } = await supabase
    .from('purchase_orders')
    .select(`
      *,
      vendor:vendors(company_name, category),
      rfq:rfqs(rfq_number, title),
      invoice:invoices(id, invoice_number, status)
    `)
    .order('generated_at', { ascending: false })

  return <POManagement pos={pos ?? []} />
}
