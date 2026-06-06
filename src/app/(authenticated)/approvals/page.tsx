import { createClient } from '@/lib/supabase/server'
import { ApprovalWorkflow } from './approval-workflow'

export default async function ApprovalsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: approvals } = await supabase
    .from('approvals')
    .select(`
      *,
      rfq:rfqs(rfq_number, title, category),
      quotation:quotations(quotation_number, grand_total, delivery_days, vendor:vendors(company_name)),
      vendor:vendors(company_name, category, rating),
      requester:profiles!approvals_requested_by_fkey(first_name, last_name),
      decider:profiles!approvals_decided_by_fkey(first_name, last_name)
    `)
    .order('created_at', { ascending: false })

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user?.id ?? '')
    .single()

  return <ApprovalWorkflow approvals={approvals ?? []} userRole={profile?.role ?? ''} />
}
