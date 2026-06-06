'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addVendor(data: {
  company_name: string
  gst_number?: string
  business_address: string
  category: string
  first_name: string
  last_name: string
  email: string
  phone?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Check role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || !['admin', 'procurement_officer'].includes(profile.role)) {
    return { error: 'Only admins and procurement officers can add vendors' }
  }

  if (!data.company_name || !data.business_address || !data.category || !data.first_name || !data.last_name || !data.email) {
    return { error: 'Company name, category, address, first name, last name, and email are required' }
  }

  // Check if profile/email already exists
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', data.email.toLowerCase().trim())
    .maybeSingle()

  if (existingProfile) {
    return { error: 'A user with this email address already exists' }
  }

  // Generate temporary password
  const tempPassword = 'Welcome@VendorBridge' + Math.floor(1000 + Math.random() * 9000)

  // Register vendor user using simple client (avoid modifying current session cookies)
  const { createClient: createSimpleClient } = await import('@supabase/supabase-js')
  const simpleClient = createSimpleClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data: signUpData, error: signUpError } = await simpleClient.auth.signUp({
    email: data.email.toLowerCase().trim(),
    password: tempPassword,
    options: {
      data: {
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone || '',
        role: 'vendor',
        company_name: data.company_name,
        gst_number: data.gst_number || '',
        business_address: data.business_address,
        vendor_category: data.category,
      },
    },
  })

  if (signUpError) {
    return { error: signUpError.message }
  }

  if (!signUpData.user) {
    return { error: 'Failed to create vendor account' }
  }

  // Get vendor row created by trigger
  const { data: vendor, error: vendorFetchError } = await supabase
    .from('vendors')
    .select('id')
    .eq('profile_id', signUpData.user.id)
    .single()

  if (vendorFetchError || !vendor) {
    return { error: 'Vendor account created, but failed to link profile: ' + (vendorFetchError?.message || 'unknown error') }
  }

  // Update vendor status to active and set created_by
  const { error: updateError } = await supabase
    .from('vendors')
    .update({
      status: 'active',
      created_by: user.id,
    })
    .eq('id', vendor.id)

  if (updateError) {
    return { error: 'Failed to activate vendor record: ' + updateError.message }
  }

  // Send welcome email via Resend
  const { sendEmail } = await import('@/lib/resend')
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #059669;">Welcome to VendorBridge!</h2>
      <p>Dear ${data.first_name} ${data.last_name},</p>
      <p>Your company <strong>${data.company_name}</strong> has been registered as a vendor on VendorBridge.</p>
      <p>You can now access your Vendor Dashboard to view assigned RFQs, submit quotations, and manage purchase orders/invoices.</p>
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <h3 style="margin-top: 0; font-size: 16px; color: #1e293b;">Your Login Credentials</h3>
        <p style="margin: 5px 0;"><strong>Portal URL:</strong> <a href="${process.env.NEXT_PUBLIC_APP_URL}/login" style="color: #2563eb;">${process.env.NEXT_PUBLIC_APP_URL}/login</a></p>
        <p style="margin: 5px 0;"><strong>Username/Email:</strong> ${data.email}</p>
        <p style="margin: 5px 0;"><strong>Temporary Password:</strong> <code style="background-color: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${tempPassword}</code></p>
      </div>
      <p style="color: #ef4444; font-size: 13px;"><em>Note: For security reasons, please change your password immediately after your first login.</em></p>
      <p>Best regards,<br/>The Procurement Team</p>
    </div>
  `

  await sendEmail({
    to: data.email,
    subject: 'Welcome to VendorBridge - Vendor Account Registered',
    html: emailHtml,
  })

  // Log activity
  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'vendor_created',
    entity_type: 'vendor',
    entity_id: vendor.id,
    title: 'Vendor Added',
    description: `Added vendor "${data.company_name}" (${data.category})`,
    metadata: { company_name: data.company_name, category: data.category },
  })

  revalidatePath('/vendors')
  return { success: true, vendorId: vendor.id }
}


export async function updateVendorStatus(vendorId: string, status: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('vendors')
    .update({ status })
    .eq('id', vendorId)

  if (error) return { error: error.message }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'vendor_status_changed',
    entity_type: 'vendor',
    entity_id: vendorId,
    title: 'Vendor Status Updated',
    description: `Vendor status changed to "${status}"`,
  })

  revalidatePath('/vendors')
  return { success: true }
}
