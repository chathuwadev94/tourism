import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Container, SectionHeading } from '@/components/ui'
import type { Locale } from '@/i18n/config'
import { buildMetadata } from '@/lib/seo/metadata'

import { TourListing } from './TourListing'

export async function generateMetadata({ params, searchParams }: PageProps<'/[locale]/tours'>): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const sp = await searchParams
  const t = await getTranslations({ locale, namespace: 'Tours' })
  return buildMetadata({
    locale,
    path: '/tours',
    title: t('listTitle'),
    description: t('metaDescription'),
    // Filtered/sorted variants are not indexed (canonical points to /tours); trip-type pages are the SEO landing pages
    noindex: Object.keys(sp).length > 0,
  })
}

export default async function ToursPage({ params, searchParams }: PageProps<'/[locale]/tours'>) {
  const locale = (await params).locale as Locale
  setRequestLocale(locale)
  const [t, tc, sp] = await Promise.all([getTranslations('Tours'), getTranslations('Common'), searchParams])

  return (
    <Container className="py-10">
      <Breadcrumbs
        locale={locale}
        className="mb-6"
        items={[
          { name: tc('home'), path: '/' },
          { name: t('listTitle'), path: '/tours' },
        ]}
      />
      <SectionHeading as="h1" title={t('listTitle')} subtitle={t('listSubtitle')} />
      <TourListing locale={locale} searchParams={sp} basePath="/tours" />
    </Container>
  )
}
