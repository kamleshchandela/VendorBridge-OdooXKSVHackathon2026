import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { RfqDetailView } from './rfq-detail-view'

export default async function RfqDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: rfq } = await supabase
    .from('rfqs')
    .select(`
      *,
      creator:profiles!rfqs_created_by_fkey(first_name, last_name, email),
      line_items:rfq_line_items(*, id),
      vendor_assignments:rfq_vendor_assignments(
        *,
        vendor:vendors(id, company_name, category, rating)
      ),
      quotations:quotations(
        *,
        vendor:vendors(id, company_name, category, rating),
        line_items:quotation_line_items(*)
      )
    `)
    .eq('id', id)
    .single()

  if (!rfq) notFound()

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', (await supabase.auth.getUser()).data.user?.id ?? '')
    .single()

  return <RfqDetailView rfq={rfq} userRole={profile?.role ?? ''} />
}
