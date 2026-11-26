import type { Metadata } from 'next'

import { defaultLocale, type Locale, locales, ogLocales } from '@/i18n/config'
import type { Media } from '@/payload-types'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { getSiteSettings } from '@/lib/data'
import { absoluteUrl, populated } from '@/lib/utils'

/** "/tours/x" → "/fr/tours/x" (English has no prefix). */
export function localizedPath(path: string, locale: Locale) {
  const clean = path === '/' ? '' : path
  return locale === defaultLocale ? clean || '/' : `/${locale}${clean}`
}

export const localizedUrl = (path: string, locale: Locale) => `${SITE_URL}${localizedPath(path, locale)}`

/** hreflang map for every supported language + x-default. */
export function languageAlternates(path: string) {
  return {
    ...Object.fromEntries(locales.map((l) => [l, localizedUrl(path, l)])),
    'x-default': localizedUrl(path, defaultLocale),
  }
}

export function ogImageFromMedia(media: Media | null | undefined) {
  if (!media?.url || !media.mimeType?.startsWith('image/')) return undefined
  const og = media.sizes?.og?.url
  return {
    url: absoluteUrl(og || media.url, SITE_URL),
    width: og ? 1200 : (media.width ?? undefined),
    height: og ? 630 : (media.height ?? undefined),
    alt: media.alt,
  }
}

type BuildMetadataArgs = {
  locale: Locale
  /** Path without locale prefix, e.g. "/tours/cultural-triangle" */
  path: string
  title: string
  description?: string | null
  image?: Media | null
  type?: 'website' | 'article'
  noindex?: boolean
}

/** Page metadata: canonical + hreflang, Open Graph/Twitter (falls back to the default share image). */
export async function buildMetadata({ locale, path, title, description, image, type = 'website', noindex }: BuildMetadataArgs): Promise<Metadata> {
  const url = localizedUrl(path, locale)
  const fallback = image ? null : populated<Media>((await getSiteSettings(locale))?.defaultShareImage as Media | number)
  const ogImage = ogImageFromMedia(image ?? fallback)
  return {
    title,
    description: description ?? undefined,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type,
      url,
      title,
      description: description ?? undefined,
      siteName: SITE_NAME,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
      images: ogImage ? [ogImage] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: description ?? undefined,
      images: ogImage ? [ogImage.url] : undefined,
    },
    // Only set when needed: an explicit `undefined` would override the layout's
    // noindex for preview deployments
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
