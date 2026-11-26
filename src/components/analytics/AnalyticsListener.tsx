'use client'

import { useEffect } from 'react'

import { ATTRIBUTION_COOKIE, ATTRIBUTION_MAX_AGE, ATTRIBUTION_PARAMS, type Attribution } from '@/lib/analytics/attribution'
import { track, type AnalyticsEventMap } from '@/lib/analytics/events'

/**
 * One tiny client component for site-wide tracking, so individual buttons/links can stay
 * Server Components (zero JS):
 *  - stores UTM / gclid / fbclid attribution in a first-party cookie
 *  - tracks clicks on any element with `data-track="contact_click"` + `data-track-*` params
 */
export function AnalyticsListener() {
  useEffect(() => {
    // --- Attribution (last non-direct touch) ---
    const params = new URLSearchParams(window.location.search)
    const hasCampaign = ATTRIBUTION_PARAMS.some((p) => params.has(p))
    const externalReferrer = document.referrer && !document.referrer.startsWith(window.location.origin)
    if (hasCampaign || externalReferrer) {
      const data: Attribution = {}
      for (const p of ATTRIBUTION_PARAMS) {
        const v = params.get(p)
        if (v) data[p] = v.slice(0, 200)
      }
      if (externalReferrer) data.referrer = document.referrer.slice(0, 300)
      data.landing_page = window.location.pathname
      document.cookie = `${ATTRIBUTION_COOKIE}=${encodeURIComponent(JSON.stringify(data))}; Max-Age=${ATTRIBUTION_MAX_AGE}; Path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
    }

    // --- Declarative click tracking ---
    const onClick = (event: MouseEvent) => {
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-track]')
      if (!el) return
      const name = el.dataset.track as keyof AnalyticsEventMap
      const payload: Record<string, string> = {}
      for (const [key, value] of Object.entries(el.dataset)) {
        if (key.startsWith('track') && key !== 'track' && value) {
          // data-track-method="whatsapp" → dataset.trackMethod → "method"
          const param = key.slice(5).replace(/^./, (c) => c.toLowerCase()).replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)
          payload[param] = value
        }
      }
      if (name === 'select_item') {
        // GA4 ecommerce shape
        track('select_item', {
          item_list_id: payload.item_list_id ?? '',
          item_list_name: payload.item_list_id ?? '',
          items: [{ item_id: payload.item_id ?? '', item_name: payload.item_name ?? '', index: Number(payload.index ?? 0) }],
        })
        return
      }
      track(name, payload as never)
    }
    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [])

  return null
}
