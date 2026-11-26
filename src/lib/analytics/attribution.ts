/**
 * Marketing attribution: the last non-direct visit's UTM parameters / ad click IDs are stored
 * in a first-party cookie and attached to every enquiry, so the admin shows which campaign
 * produced each booking request.
 */
export const ATTRIBUTION_COOKIE = 'lt_attr'
export const ATTRIBUTION_MAX_AGE = 60 * 60 * 24 * 90 // 90 days

export const ATTRIBUTION_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'] as const

export type Attribution = Partial<Record<(typeof ATTRIBUTION_PARAMS)[number] | 'referrer' | 'landing_page', string>>

export function parseAttribution(raw: string | undefined): Attribution {
  if (!raw) return {}
  try {
    const parsed = JSON.parse(decodeURIComponent(raw))
    if (!parsed || typeof parsed !== 'object') return {}
    // Only keep known string keys, truncated (cookie is user-controlled input)
    const allowed = [...ATTRIBUTION_PARAMS, 'referrer', 'landing_page'] as const
    return Object.fromEntries(
      allowed.filter((k) => typeof parsed[k] === 'string').map((k) => [k, String(parsed[k]).slice(0, 300)]),
    )
  } catch {
    return {}
  }
}
