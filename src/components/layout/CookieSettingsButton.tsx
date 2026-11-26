'use client'

import { OPEN_CONSENT_EVENT } from '../analytics/consent'

export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button type="button" className="hover:text-white" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      {label}
    </button>
  )
}
