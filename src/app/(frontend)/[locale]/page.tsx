import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { draftMode } from 'next/headers'

import { defaultHomeLayout, RenderBlocks } from '@/components/blocks/RenderBlocks'
import type { Locale } from '@/i18n/config'
import { getPageBySlug, getSiteSettings } from '@/lib/data'
import { HOME_SLUG } from '@/lib/preview'
import { buildMetadata } from '@/lib/seo/metadata'
import { SITE_NAME } from '@/lib/site'
import { populated } from '@/lib/utils'
import type { Media } from '@/payload-types'

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const [t, settings, page] = await Promise.all([
    getTranslations({ locale, namespace: 'Meta' }),
    getSiteSettings(locale),
    getPageBySlug(HOME_SLUG, locale),
  ])
  return {
    ...(await buildMetadata({
      locale,
      path: '/',
      title: page?.meta?.title || t('homeTitle'),
      description: page?.meta?.description || t('siteDescription'),
      image: populated<Media>((page?.meta?.image ?? settings?.defaultShareImage) as Media | number),
    })),
    // use the full title as-is (no "| Site" template duplication)
    title: { absolute: page?.meta?.title || `${t('homeTitle')} | ${settings?.siteName || SITE_NAME}` },
  }
}

/** Home page = the CMS page with slug "home" (Admin → Website → Pages). */
export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const locale = (await params).locale as Locale
  setRequestLocale(locale)

  const { isEnabled: draft } = await draftMode()
  const [page, t] = await Promise.all([getPageBySlug(HOME_SLUG, locale, { draft }), getTranslations('Home')])
  const blocks = page?.layout?.length ? page.layout : defaultHomeLayout
  const hasHero = blocks.some((b) => b.blockType === 'heroSlider' && !b.hidden)

  return (
    <>
      {/* Every page needs exactly one h1; the hero slider provides it, otherwise add a visually hidden one */}
      {!hasHero && <h1 className="sr-only">{page?.title || t('heroTitle')}</h1>}
      <RenderBlocks blocks={blocks} locale={locale} />
    </>
  )
}
