export type FormState = {
  status: 'idle' | 'success' | 'invalid' | 'error'
  /** field name → true when invalid (messages are rendered client-side in the visitor's language) */
  fieldErrors?: Record<string, boolean>
}

export const initialFormState: FormState = { status: 'idle' }

/** Minimum time (ms) between rendering the form and submitting. Bots submit instantly. */
export const MIN_FILL_TIME_MS = 2500

/**
 * Cheap spam protection without third-party scripts:
 *  - "website" honeypot field is hidden from humans
 *  - form must be on screen for a few seconds
 * Upgrade path: Vercel BotID or Cloudflare Turnstile if spam appears.
 */
export function looksLikeBot(formData: FormData) {
  if (formData.get('website')) return true
  const renderedAt = Number(formData.get('_t'))
  return !renderedAt || Date.now() - renderedAt < MIN_FILL_TIME_MS
}

export function zodFieldErrors(issues: { path: PropertyKey[] }[]) {
  return Object.fromEntries(issues.map((i) => [String(i.path[0]), true]))
}
