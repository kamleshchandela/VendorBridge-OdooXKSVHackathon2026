import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { VendorPortalLayout } from '@/components/layout/vendor-portal-layout'

export default async function VendorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('first_name, last_name, email, role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'vendor') redirect('/dashboard')

  const { data: vendor } = await supabase
    .from('vendors')
    .select('id, company_name')
    .eq('profile_id', user.id)
    .single()

  return (
    <VendorPortalLayout user={profile} vendorId={vendor?.id ?? ''} companyName={vendor?.company_name ?? ''}>
      {children}
    </VendorPortalLayout>
  )
}
