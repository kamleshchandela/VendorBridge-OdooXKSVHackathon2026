import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SettingsView } from './settings-view'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  let vendorData = null
  if (profile?.role === 'vendor') {
    const { data: vendor } = await supabase
      .from('vendors')
      .select('*')
      .eq('profile_id', user.id)
      .single()
    vendorData = vendor
  }

  return <SettingsView profile={profile} vendor={vendorData} email={user.email} />
}
