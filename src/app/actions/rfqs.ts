'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function sendRfqInvitationEmails(rfqId: string, supabase: any) {
  try {
    // 1. Fetch RFQ details and line items
    const { data: rfq } = await supabase
      .from('rfqs')
      .select(`
        id,
        rfq_number,
        title,
        category,
        deadline,
        description,
        line_items:rfq_line_items(item_name, quantity, unit)
      `)
      .eq('id', rfqId)
      .single()

    if (!rfq) return

    // 2. Fetch assigned vendors and their profiles
    const { data: assignments } = await supabase
      .from('rfq_vendor_assignments')
      .select(`
        vendor:vendors(
          id,
          company_name,
          profile:profiles!vendors_profile_id_fkey(first_name, last_name, email)
        )
      `)
      .eq('rfq_id', rfqId)

    if (!assignments || assignments.length === 0) return

    const { sendEmail } = await import('@/lib/resend')

    // 3. For each vendor, send a personalized email
    for (const item of assignments) {
      const vendor = item.vendor as any
      if (!vendor || !vendor.profile || !vendor.profile.email) continue

      const email = vendor.profile.email
      const firstName = vendor.profile.first_name
      const lastName = vendor.profile.last_name
      const companyName = vendor.company_name

      const itemsHtml = rfq.line_items && rfq.line_items.length > 0
        ? `
          <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
            <thead>
              <tr style="background-color: #f1f5f9; text-align: left;">
                <th style="padding: 8px; border: 1px solid #cbd5e1; font-size: 14px;">Item Name</th>
                <th style="padding: 8px; border: 1px solid #cbd5e1; font-size: 14px;">Quantity</th>
                <th style="padding: 8px; border: 1px solid #cbd5e1; font-size: 14px;">Unit</th>
              </tr>
            </thead>
            <tbody>
              ${rfq.line_items.map((li: any) => `
                <tr>
                  <td style="padding: 8px; border: 1px solid #cbd5e1; font-size: 14px;">${li.item_name}</td>
                  <td style="padding: 8px; border: 1px solid #cbd5e1; font-size: 14px;">${li.quantity}</td>
                  <td style="padding: 8px; border: 1px solid #cbd5e1; font-size: 14px;">${li.unit}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `
        : '<p>Please refer to the RFQ portal for item details.</p>'

      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #2563eb; margin-top: 0;">New Request for Quotation (RFQ) Invitation</h2>
          <p>Dear ${firstName} ${lastName},</p>
          <p>Your company <strong>${companyName}</strong> has been invited to submit a quotation for RFQ <strong>${rfq.rfq_number}</strong>.</p>
          
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #2563eb;">
            <h3 style="margin-top: 0; font-size: 16px; color: #1e293b;">RFQ Details</h3>
            <p style="margin: 5px 0;"><strong>Title:</strong> ${rfq.title}</p>
            <p style="margin: 5px 0;"><strong>Category/Domain:</strong> ${rfq.category}</p>
            <p style="margin: 5px 0;"><strong>Submission Deadline:</strong> ${new Date(rfq.deadline).toLocaleDateString('en-IN')}</p>
            ${rfq.description ? `<p style="margin: 5px 0;"><strong>Description:</strong> ${rfq.description}</p>` : ''}
          </div>

          <h3 style="font-size: 15px; color: #1e293b; margin-bottom: 5px;">Required Items</h3>
          ${itemsHtml}

          <div style="margin: 25px 0; text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/login" 
               style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;">
              View RFQ & Submit Quotation
            </a>
          </div>

          <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
            If you are not logged in, please use the credentials provided in your registration/welcome email.
          </p>
          <p>Best regards,<br/>The Procurement Team</p>
        </div>
      `

      await sendEmail({
        to: email,
        subject: `Invitation to Quote: ${rfq.rfq_number} - ${rfq.title}`,
        html: emailHtml,
      })
    }
  } catch (err) {
    console.error('Error in sendRfqInvitationEmails:', err)
  }
}

export async function createRFQ(data: {
  title: string
  category: string
  deadline: string
  description?: string
  lineItems: { item_name: string; quantity: number; unit: string; description?: string }[]
  vendorIds: string[]
  publish: boolean
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Validate
  if (!data.title || data.title.length < 5) return { error: 'Title must be at least 5 characters' }
  if (!data.category) return { error: 'Category is required' }
  if (!data.deadline) return { error: 'Deadline is required' }
  if (new Date(data.deadline) <= new Date()) return { error: 'Deadline must be a future date' }
  if (!data.lineItems || data.lineItems.length === 0) return { error: 'At least one line item is required' }
  if (data.publish && (!data.vendorIds || data.vendorIds.length === 0)) {
    return { error: 'At least one vendor must be assigned to publish' }
  }

  const status = data.publish ? 'published' : 'draft'

  // Insert RFQ
  const { data: rfq, error: rfqError } = await supabase
    .from('rfqs')
    .insert({
      title: data.title,
      category: data.category,
      deadline: data.deadline,
      description: data.description || null,
      status,
      created_by: user.id,
    })
    .select()
    .single()

  if (rfqError) return { error: rfqError.message }

  // Insert line items
  const lineItemsData = data.lineItems.map((item, idx) => ({
    rfq_id: rfq.id,
    item_name: item.item_name,
    quantity: item.quantity,
    unit: item.unit,
    description: item.description || null,
    sort_order: idx,
  }))

  const { error: liError } = await supabase.from('rfq_line_items').insert(lineItemsData)
  if (liError) return { error: liError.message }

  // Insert vendor assignments
  if (data.vendorIds && data.vendorIds.length > 0) {
    const assignments = data.vendorIds.map((vendorId) => ({
      rfq_id: rfq.id,
      vendor_id: vendorId,
    }))
    const { error: vaError } = await supabase.from('rfq_vendor_assignments').insert(assignments)
    if (vaError) return { error: vaError.message }
  }

  // Log activity
  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: data.publish ? 'rfq_published' : 'rfq_created',
    entity_type: 'rfq',
    entity_id: rfq.id,
    title: data.publish ? 'RFQ Published' : 'RFQ Created',
    description: `${data.publish ? 'Published' : 'Created'} RFQ "${data.title}"`,
    metadata: { rfq_number: rfq.rfq_number, category: data.category },
  })

  // Create notifications and send emails for assigned vendors (on publish)
  if (data.publish && data.vendorIds.length > 0) {
    const vendorProfiles = await supabase
      .from('vendors')
      .select('profile_id')
      .in('id', data.vendorIds)

    if (vendorProfiles.data) {
      const notifications = vendorProfiles.data
        .filter(v => v.profile_id)
        .map(v => ({
          user_id: v.profile_id!,
          type: 'rfq_created',
          title: 'New RFQ Assigned',
          message: `You have been invited to quote on "${data.title}"`,
          entity_type: 'rfq',
          entity_id: rfq.id,
        }))
      if (notifications.length > 0) {
        await supabase.from('notifications').insert(notifications)
      }
    }

    // Send personalized emails
    await sendRfqInvitationEmails(rfq.id, supabase)
  }

  revalidatePath('/rfqs')
  return { success: true, rfqId: rfq.id }
}

export async function updateRFQStatus(rfqId: string, status: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('rfqs')
    .update({ status })
    .eq('id', rfqId)

  if (error) return { error: error.message }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: `rfq_${status}`,
    entity_type: 'rfq',
    entity_id: rfqId,
    title: `RFQ Status Updated`,
    description: `RFQ status changed to "${status}"`,
  })

  // If status is published, create notifications and send emails
  if (status === 'published') {
    const { data: assignments } = await supabase
      .from('rfq_vendor_assignments')
      .select(`
        vendor:vendors(profile_id)
      `)
      .eq('rfq_id', rfqId)

    if (assignments) {
      const { data: rfqData } = await supabase
        .from('rfqs')
        .select('title')
        .eq('id', rfqId)
        .single()
      
      const title = rfqData?.title || 'RFQ'
      const notifications = assignments
        .filter((a: any) => a.vendor?.profile_id)
        .map((a: any) => ({
          user_id: a.vendor.profile_id!,
          type: 'rfq_created',
          title: 'New RFQ Assigned',
          message: `You have been invited to quote on "${title}"`,
          entity_type: 'rfq',
          entity_id: rfqId,
        }))

      if (notifications.length > 0) {
        await supabase.from('notifications').insert(notifications)
      }
    }

    // Send invitations
    await sendRfqInvitationEmails(rfqId, supabase)
  }

  revalidatePath('/rfqs')
  revalidatePath(`/rfqs/${rfqId}`)
  return { success: true }
}

export async function selectVendor(rfqId: string, quotationId: string, vendorId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Mark selected quotation
  await supabase.from('quotations').update({ is_selected: true, status: 'accepted' }).eq('id', quotationId)

  // Reject all others
  await supabase.from('quotations')
    .update({ status: 'rejected' })
    .eq('rfq_id', rfqId)
    .neq('id', quotationId)
    .in('status', ['submitted', 'modified'])

  // Update RFQ
  await supabase.from('rfqs').update({ status: 'vendor_selected' }).eq('id', rfqId)

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'vendor_selected',
    entity_type: 'rfq',
    entity_id: rfqId,
    title: 'Vendor Selected',
    description: `Vendor selected for procurement`,
    metadata: { quotation_id: quotationId, vendor_id: vendorId },
  })

  // Send email to the selected vendor
  const { data: vendorData } = await supabase
    .from('vendors')
    .select(`
      company_name,
      profile:profiles!vendors_profile_id_fkey(first_name, last_name, email)
    `)
    .eq('id', vendorId)
    .single()

  const { data: rfqData } = await supabase.from('rfqs').select('rfq_number, title').eq('id', rfqId).single()

  if (vendorData && vendorData.profile?.email && rfqData) {
    const { sendEmail } = await import('@/lib/resend')
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #059669; margin-top: 0;">Quotation Selected - Congratulations!</h2>
        <p>Dear ${vendorData.profile.first_name} ${vendorData.profile.last_name},</p>
        <p>We are pleased to inform you that your quotation for RFQ <strong>${rfqData.rfq_number}</strong> (${rfqData.title}) has been <strong>selected</strong>.</p>
        
        <div style="background-color: #f0fdf4; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #059669;">
          <p style="margin: 0; color: #166534;">Your quotation has now been sent for final management approval. Once approved, you will receive the official Purchase Order.</p>
        </div>

        <div style="margin: 25px 0; text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/login" 
             style="background-color: #059669; color: #ffffff; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;">
            View Quotation Status
          </a>
        </div>

        <p>Best regards,<br/>The Procurement Team</p>
      </div>
    `
    await sendEmail({
      to: vendorData.profile.email,
      subject: `Quotation Selected: ${rfqData.rfq_number} - ${rfqData.title}`,
      html: emailHtml,
    })
  }

  revalidatePath('/rfqs')
  return { success: true }
}

export async function selectVendorAndApprove(rfqId: string, quotationId: string, vendorId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Select vendor first
  await selectVendor(rfqId, quotationId, vendorId)

  // Create approval
  const { data: approval, error: approvalError } = await supabase
    .from('approvals')
    .insert({
      rfq_id: rfqId,
      quotation_id: quotationId,
      vendor_id: vendorId,
      requested_by: user.id,
      status: 'pending',
    })
    .select()
    .single()

  if (approvalError) return { error: approvalError.message }

  // Update RFQ status
  await supabase.from('rfqs').update({ status: 'approval_pending' }).eq('id', rfqId)

  // Notify managers
  const { data: managers } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'manager')

  if (managers) {
    const notifications = managers.map(m => ({
      user_id: m.id,
      type: 'approval_pending',
      title: 'New Approval Request',
      message: `A vendor selection requires your approval`,
      entity_type: 'approval',
      entity_id: approval.id,
    }))
    await supabase.from('notifications').insert(notifications)
  }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'approval_created',
    entity_type: 'approval',
    entity_id: approval.id,
    title: 'Approval Requested',
    description: `Approval requested for vendor selection`,
    metadata: { rfq_id: rfqId, quotation_id: quotationId },
  })

  revalidatePath('/rfqs')
  revalidatePath(`/rfqs/${rfqId}`)
  revalidatePath('/approvals')
  return { success: true }
}
