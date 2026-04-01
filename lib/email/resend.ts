import { Resend } from 'resend'

function hasRealResendKey() {
  const key = process.env.RESEND_API_KEY
  return Boolean(key && !key.startsWith('your_'))
}

export const resend = hasRealResendKey() ? new Resend(process.env.RESEND_API_KEY) : null

export const sendEmail = async ({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) => {
  if (!resend) {
    return { data: null, error: null }
  }

  try {
    const data = await resend.emails.send({
      from: 'Golf Charity <hello@golfcharity.com>',
      to,
      subject,
      html,
    })
    return { data, error: null }
  } catch (error) {
    return { data: null, error }
  }
}
