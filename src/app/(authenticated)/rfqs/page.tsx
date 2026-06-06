import { createClient } from '@/lib/supabase/server'
import { RfqManagement } from './rfq-management'

export default async function RfqsPage() {
  const supabase = await createClient()

  const { data: rfqs } = await supabase
    .from('rfqs')
    .select(`
      *,
      creator:profiles!rfqs_created_by_fkey(first_name, last_name),
      line_items:rfq_line_items(count),
      vendor_assignments:rfq_vendor_assignments(count),
      quotations:quotations(count)
    `)
    .order('created_at', { ascending: false })

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', (await supabase.auth.getUser()).data.user?.id ?? '')
    .single()

  return <RfqManagement rfqs={rfqs ?? []} userRole={profile?.role ?? ''} />
}
