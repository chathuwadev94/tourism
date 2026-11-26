import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Container, SectionHeading } from '@/components/ui'
import { RichText } from '@/components/ui/RichText'
import type { Locale } from '@/i18n/config'
import { getTripTypeBySlug } from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'
import { populated } from '@/lib/utils'
import type { Media } from '@/payload-types'

import { TourListing } from '../../TourListing'

/** Trip-type landing pages (/tours/type/wildlife-safari): the main SEO entry points per category. */
export async function generateMetadata({ params, searchParams }: PageProps<'/[locale]/tours/type/[slug]'>): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string }
  const type = await getTripTypeBySlug(slug, locale)
  if (!type) return {}
  const t = await getTranslations({ locale, namespace: 'Tours' })
  return buildMetadata({
    locale,
    path: `/tours/type/${slug}`,
    title: type.meta?.title || t('typeToursTitle', { type: type.name }),
    description: type.meta?.description || type.summary,
    image: populated<Media>((type.meta?.image ?? type.image) as Media | number),
    noindex: Object.keys(await searchParams).length > 0,
  })
}

export default async function TripTypePage({ params, searchParams }: PageProps<'/[locale]/tours/type/[slug]'>) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string }
  setRequestLocale(locale)
  const [type, t, tc, sp] = await Promise.all([
    getTripTypeBySlug(slug, locale),
    getTranslations('Tours'),
    getTranslations('Common'),
    searchParams,
  ])
  if (!type) notFound()

  return (
    <Container className="py-10">
      <Breadcrumbs
        locale={locale}
        className="mb-6"
        items={[
          { name: tc('home'), path: '/' },
          { name: t('listTitle'), path: '/tours' },
          { name: type.name, path: `/tours/type/${slug}` },
        ]}
      />
      <SectionHeading as="h1" title={t('typeToursTitle', { type: type.name })} subtitle={type.summary ?? undefined} />
      <TourListing locale={locale} searchParams={sp} basePath={`/tours/type/${slug}`} fixedType={slug} />
      {type.description && (
        <div className="mt-14 max-w-3xl">
          <RichText data={type.description} />
        </div>
      )}
    </Container>
  )
}
