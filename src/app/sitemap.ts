import type { MetadataRoute } from 'next'

import { defaultLocale, locales } from '@/i18n/config'
import { getPageSlugs, getTourSlugs, listDestinations, listTripTypes } from '@/lib/data'
import { languageAlternates, localizedUrl } from '@/lib/seo/metadata'

/** /sitemap.xml: every public URL in every language, with hreflang alternates. Refreshed hourly. */
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tours, destinations, tripTypes, pages] = await Promise.all([
    getTourSlugs(),
    listDestinations(defaultLocale),
    listTripTypes(defaultLocale),
    getPageSlugs(),
  ])

  const entries: { path: string; lastModified?: string; priority: number }[] = [
    { path: '/', priority: 1 },
    { path: '/tours', priority: 0.9 },
    { path: '/destinations', priority: 0.7 },
    { path: '/tailor-made', priority: 0.7 },
    { path: '/contact', priority: 0.5 },
    ...tours.map((t) => ({ path: `/tours/${t.slug}`, lastModified: t.updatedAt, priority: 0.9 })),
    ...tripTypes.map((t) => ({ path: `/tours/type/${t.slug}`, lastModified: t.updatedAt, priority: 0.8 })),
    ...destinations.map((d) => ({ path: `/destinations/${d.slug}`, lastModified: d.updatedAt, priority: 0.7 })),
    ...pages.map((p) => ({ path: `/${p.slug}`, lastModified: p.updatedAt, priority: 0.4 })),
  ]

  return entries.flatMap(({ path, lastModified, priority }) =>
    locales.map((locale) => ({
      url: localizedUrl(path, locale),
      lastModified: lastModified ? new Date(lastModified) : undefined,
      priority,
      alternates: { languages: languageAlternates(path) },
    })),
  )
}
