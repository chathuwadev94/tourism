import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import type { SiteSetting } from '@/payload-types'
import { SITE_NAME } from '@/lib/site'

import { Container } from '../ui'
import { CookieSettingsButton } from './CookieSettingsButton'

export async function Footer({ settings }: { settings: SiteSetting | null }) {
  const t = await getTranslations('Footer')
  const nav = await getTranslations('Nav')
  const name = settings?.siteName || SITE_NAME
  const social = Object.entries(settings?.social ?? {}).filter(([, url]) => typeof url === 'string' && url)

  return (
    <footer className="relative mt-24 bg-deep text-white/70">
      {/* wave edge: sea meeting the shore */}
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute inset-x-0 top-px h-10 w-full -translate-y-full text-deep sm:h-16" aria-hidden>
        <path fill="currentColor" d="M0 48c120-26 240-40 360-28s240 52 360 52 240-38 360-50 240 2 360 18v40H0z" />
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_oklab,var(--brand-sea)_30%,transparent),transparent_55%)]" aria-hidden />
      <Container className="relative grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-xl font-semibold text-white">{name}</p>
          <p className="mt-3 text-sm leading-relaxed">{t('about')}</p>
        </div>
        <div>
          <p className="footer-heading">{t('explore')}</p>
          <ul className="footer-list">
            <li><Link href="/tours">{nav('tours')}</Link></li>
            <li><Link href="/destinations">{nav('destinations')}</Link></li>
            <li><Link href="/tailor-made">{nav('tailorMade')}</Link></li>
          </ul>
        </div>
        <div>
          <p className="footer-heading">{t('company')}</p>
          <ul className="footer-list">
            <li><Link href="/about-us">{nav('about')}</Link></li>
            <li><Link href="/privacy-policy">{t('privacy')}</Link></li>
            <li><Link href="/terms">{t('terms')}</Link></li>
            <li><CookieSettingsButton label={t('cookieSettings')} /></li>
          </ul>
        </div>
        <div>
          <p className="footer-heading">{t('contact')}</p>
          <ul className="footer-list">
            {settings?.email && (
              <li>
                <a href={`mailto:${settings.email}`} data-track="contact_click" data-track-method="email" data-track-location="footer">
                  {settings.email}
                </a>
              </li>
            )}
            {settings?.phone && (
              <li>
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} data-track="contact_click" data-track-method="phone" data-track-location="footer">
                  {settings.phone}
                </a>
              </li>
            )}
            {social.map(([network, url]) => (
              <li key={network}>
                <a href={url as string} target="_blank" rel="noopener noreferrer" className="capitalize">
                  {network}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
      <div className="relative border-t border-white/10">
        <Container className="py-6 text-xs text-white/50">
          © {new Date().getFullYear()} {name}. {t('rights')}
        </Container>
      </div>
    </footer>
  )
}
