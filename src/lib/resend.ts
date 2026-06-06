import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string | string[]
  subject: string
  html: string
  text?: string
}) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.warn('RESEND_API_KEY is not defined. Skipping email sending.')
    return { success: false, error: 'No API key' }
  }

  try {
    const recipients = Array.isArray(to) ? to : [to]
    
    // In Resend sandbox, we can only send to the verified email.
    // However, let's try sending and handle any errors.
    const { data, error } = await resend.emails.send({
      from: 'VendorBridge <onboarding@resend.dev>',
      to: recipients,
      subject,
      html,
      text: text || subject,
    })

    if (error) {
      console.error('Failed to send email via Resend:', error.message || error.name || JSON.stringify(error))
      return { success: false, error: error.message }
    }

    return { success: true, data }
  } catch (err) {
    console.error('Error sending email:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}
