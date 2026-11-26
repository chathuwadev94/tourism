'use client'

import { useLocale } from 'next-intl'

import { localeLabels, locales } from '@/i18n/config'
import { Link, usePathname } from '@/i18n/navigation'

/** Links to the same page in every language (crawlable <a> tags, not a JS-only dropdown). */
export function LocaleSwitcher({ label }: { label: string }) {
  const locale = useLocale()
  const pathname = usePathname()

  return (
    <details className="group relative">
      <summary className="header-fg flex h-10 cursor-pointer list-none items-center gap-1 rounded-full border border-current/25 px-3 text-xs font-semibold uppercase tracking-wider [&::-webkit-details-marker]:hidden">
        <span className="sr-only">{label}: </span>
        {locale}
        <svg viewBox="0 0 20 20" className="size-4 fill-current" aria-hidden>
          <path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" />
        </svg>
      </summary>
      <ul className="absolute right-0 top-12 z-50 w-40 rounded-2xl bg-white p-1 text-stone-800 shadow-2xl ring-1 ring-black/5">
        {locales.map((l) => (
          <li key={l}>
            <Link
              href={pathname}
              locale={l}
              lang={l}
              hrefLang={l}
              aria-current={l === locale ? 'true' : undefined}
              className="block rounded-xl px-3 py-2 text-sm hover:bg-primary-50 hover:text-primary-700 aria-[current]:font-semibold aria-[current]:text-primary-700"
            >
              {localeLabels[l]}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}
