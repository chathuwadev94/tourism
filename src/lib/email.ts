import 'server-only'

import { Resend } from 'resend'

const apiKey = process.env.RESEND_API_KEY
const resend = apiKey ? new Resend(apiKey) : null

const escape = (value: unknown) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Simple key/value HTML table for notification emails. */
export const detailsTable = (rows: Record<string, unknown>) =>
  `<table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">${Object.entries(rows)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `<tr><td style="color:#666;vertical-align:top">${escape(k)}</td><td>${escape(Array.isArray(v) ? v.join(', ') : v)}</td></tr>`)
    .join('')}</table>`

/** Sends an email via Resend. No-op (logged) when RESEND_API_KEY isn't configured. */
export async function sendEmail({ to, subject, html, replyTo }: { to: string; subject: string; html: string; replyTo?: string }) {
  const from = process.env.EMAIL_FROM
  if (!resend || !from || !to) {
    console.info(`[email skipped: not configured] ${subject} → ${to}`)
    return
  }
  const { error } = await resend.emails.send({ from, to, subject, html, replyTo })
  if (error) console.error('[email] failed', error)
}

export { escape as escapeHtml }
