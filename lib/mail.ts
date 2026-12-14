import ResetPassword from '@/emails/reset-email'
import LinkEmail from '@/emails/verify-email'
import { render } from '@react-email/components'
import { Resend } from 'resend'

// Keyless mode: the fork runs fully free with no email provider needed.
// Without RESEND_API_KEY nothing is sent; the link is printed to the server
// console instead, and new accounts are verified on the spot (see register).
export const emailConfigured = Boolean(process.env.RESEND_API_KEY)

const resend = emailConfigured ? new Resend(process.env.RESEND_API_KEY) : null

const appUrl = process.env.APP_URL || 'http://localhost:3000'

const logKeylessLink = (kind: string, email: string, url: string) => {
  console.log(`[keyless] ${kind}: no RESEND_API_KEY set, so nothing was emailed.`)
  console.log(`[keyless] Link for ${email}: ${url}`)
}

// Send a verification email to the user
export const sendVerificationEmail = async (email: string, token: string) => {
  const confirmLink = `${appUrl}/new-verification?token=${token}`

  if (!resend) {
    logKeylessLink('Verification', email, confirmLink)
    return
  }

  await resend.emails.send({
    from: 'Nizar <noreply@resend.dev>',
    to: email,
    subject: 'Confirm your email',
    html: render(LinkEmail({ token }))
  })

  if (process.env.RESEND_AUDIENCE) {
    resend.contacts.create({
      email: email,
      audienceId: process.env.RESEND_AUDIENCE as string
    })
  }
}

// Send password reset token to user
export const sendPasswordResetEmail = async (email: string, token: string) => {
  const resetLink = `${appUrl}/new-password?token=${token}`

  if (!resend) {
    logKeylessLink('Password reset', email, resetLink)
    return
  }

  await resend.emails.send({
    from: 'Nizar <noreply@resend.dev>',
    to: email,
    subject: 'Reset your password',
    html: render(ResetPassword({ token }))
  })
}
