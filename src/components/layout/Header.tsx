import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import { SITE_NAME } from '@/lib/site'

import { Container } from '../ui'
import { HeaderScrollState } from './HeaderScrollState'
import { LocaleSwitcher } from './LocaleSwitcher'

/**
 * Fixed header: transparent over full-bleed heroes, frosted deep-ocean once scrolled,
 * light glass on pages without a hero (styles in styles.css → .site-header).
 * The mobile menu is a native <details>, so the header only ships a tiny scroll listener.
 */
export async function Header({ siteName }: { siteName?: string | null }) {
  const t = await getTranslations('Nav')
  const links = [
    { href: '/tours', label: t('tours') },
    { href: '/destinations', label: t('destinations') },
    { href: '/tailor-made', label: t('tailorMade') },
    { href: '/about-us', label: t('about') },
    { href: '/contact', label: t('contact') },
  ] as const

  return (
    <header id="site-header" className="site-header">
      <HeaderScrollState targetId="site-header" />
      <Container className="flex h-[var(--header-h)] items-center justify-between gap-4">
        <Link href="/" className="header-fg flex items-center gap-2 font-display text-xl font-bold tracking-tight">
          <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
            <circle cx="22" cy="10" r="4" className="fill-sand-400" />
            <path d="M3 25c4-1 6-6 10-10 2 3 4 5 7 6 3 1 6 0 9-1v5H3z" className="fill-primary-600" />
            <path d="M3 27c5-2 10 2 15 0s9-2 11-1v3H3z" className="fill-sea-500" />
          </svg>
          {siteName || SITE_NAME}
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="header-fg flex items-center gap-8 text-[15px] font-medium">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="relative py-2 opacity-90 transition hover:opacity-100 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-sand-400 after:transition-transform hover:after:scale-x-100">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <LocaleSwitcher label={t('language')} />
          <Link href="/tailor-made" className="btn-primary hidden sm:inline-flex">
            {t('enquire')}
          </Link>

          <details className="group relative lg:hidden">
            <summary className="header-fg flex size-10 cursor-pointer list-none items-center justify-center rounded-full hover:bg-white/10 [&::-webkit-details-marker]:hidden">
              <span className="sr-only">{t('menu')}</span>
              <svg viewBox="0 0 24 24" className="size-6 stroke-current group-open:hidden" fill="none" strokeWidth="2" aria-hidden>
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <svg viewBox="0 0 24 24" className="hidden size-6 stroke-current group-open:block" fill="none" strokeWidth="2" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </summary>
            <nav aria-label="Mobile" className="absolute right-0 top-12 w-64 rounded-2xl bg-white p-2 text-stone-800 shadow-2xl ring-1 ring-black/5">
              <ul>
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block rounded-xl px-4 py-3 font-medium hover:bg-primary-50 hover:text-primary-700">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        </div>
      </Container>
    </header>
  )
}
