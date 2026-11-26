'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState, useSyncExternalStore } from 'react'

import { Link } from '@/i18n/navigation'

import { CONSENT_STORAGE_KEY, consentFor, OPEN_CONSENT_EVENT, type ConsentState } from './consent'

// GTM only recognises consent commands pushed as a real `arguments` object (not an array)
function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || []
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments as unknown as Record<string, unknown>)
}

const subscribeStorage = (onChange: () => void) => {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}

const readStoredConsent = () => {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY)
  } catch {
    return null
  }
}

/** Cookie consent (GDPR / Consent Mode v2). Small, no third-party script. */
export function ConsentBanner() {
  const t = useTranslations('Consent')
  // null = no choice saved yet. Server snapshot hides the banner (no hydration mismatch).
  const stored = useSyncExternalStore(subscribeStorage, readStoredConsent, () => 'server')
  const [dismissed, setDismissed] = useState(false)
  const [forcedOpen, setForcedOpen] = useState(false)
  const [customise, setCustomise] = useState(false)
  const [analytics, setAnalytics] = useState(true)
  const [marketing, setMarketing] = useState(true)

  useEffect(() => {
    const reopen = () => {
      setCustomise(true)
      setForcedOpen(true)
    }
    window.addEventListener(OPEN_CONSENT_EVENT, reopen)
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen)
  }, [])

  const save = (state: ConsentState) => {
    gtag('consent', 'update', state)
    window.dataLayer?.push({ event: 'consent_update', ...state })
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ state, savedAt: new Date().toISOString() }))
    } catch {
      /* storage blocked: choice applies to this page view only */
    }
    setDismissed(true)
    setForcedOpen(false)
  }

  const open = forcedOpen || (stored === null && !dismissed)
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t('title')}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-line bg-white p-5 text-sm shadow-2xl sm:inset-x-auto sm:left-4"
    >
      <p className="font-semibold text-ink">{t('title')}</p>
      <p className="mt-1 text-ink-muted">
        {t('body')}{' '}
        <Link href="/privacy-policy" className="underline">
          {t('policy')}
        </Link>
      </p>

      {customise && (
        <div className="mt-3 space-y-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked disabled /> {t('necessary')}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> {t('analytics')}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> {t('marketing')}
          </label>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={() => save(consentFor(true, true))}>
          {t('acceptAll')}
        </button>
        <button type="button" className="btn-secondary" onClick={() => save(consentFor(false, false))}>
          {t('reject')}
        </button>
        {customise ? (
          <button type="button" className="btn-ghost" onClick={() => save(consentFor(analytics, marketing))}>
            {t('save')}
          </button>
        ) : (
          <button type="button" className="btn-ghost" onClick={() => setCustomise(true)}>
            {t('customise')}
          </button>
        )}
      </div>
    </div>
  )
}
