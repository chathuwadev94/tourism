import type { Locale } from '@/i18n/config'
import { Link } from '@/i18n/navigation'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'

import { JsonLd } from '../seo/JsonLd'

/** Visible breadcrumbs + matching BreadcrumbList structured data. */
export function Breadcrumbs({ items, locale, className }: { items: { name: string; path: string }[]; locale: Locale; className?: string }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className={className}>
        <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-muted">
          {items.map((item, i) => (
            <li key={item.path} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden>/</span>}
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-ink-soft">
                  {item.name}
                </span>
              ) : (
                <Link href={item.path} className="hover:text-ink">
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(items, locale)} />
    </>
  )
}
