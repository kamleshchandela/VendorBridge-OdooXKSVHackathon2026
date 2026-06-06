import { createClient } from '@/lib/supabase/server'
import { VendorManagement } from './vendor-management'

export default async function VendorsPage() {
  const supabase = await createClient()

  const { data: vendors, error: vendorsError } = await supabase
    .from('vendors')
    .select(`
      *,
      profile:profiles!vendors_profile_id_fkey(first_name, last_name, email, phone)
    `)
    .order('created_at', { ascending: false })



  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', (await supabase.auth.getUser()).data.user?.id ?? '')
    .single()

  return <VendorManagement vendors={vendors ?? []} userRole={profile?.role ?? ''} />
}
