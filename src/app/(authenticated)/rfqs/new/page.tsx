import { createClient } from '@/lib/supabase/server'
import { RfqCreateForm } from './rfq-create-form'

export default async function CreateRFQPage() {
  const supabase = await createClient()

  const { data: vendors } = await supabase
    .from('vendors')
    .select('id, company_name, category')
    .eq('status', 'active')
    .order('company_name')

  return <RfqCreateForm vendors={vendors ?? []} />
}
