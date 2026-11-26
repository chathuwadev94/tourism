import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { CmsImage } from '@/components/media/CmsImage'
import { JsonLd } from '@/components/seo/JsonLd'
import { TourCard, TourGrid } from '@/components/tour/TourCard'
import { Container } from '@/components/ui'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { RichText } from '@/components/ui/RichText'
import type { Locale } from '@/i18n/config'
import { routing } from '@/i18n/routing'
import { getDestinationBySlug, listDestinations, listTours } from '@/lib/data'
import { destinationJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { populated, populatedList } from '@/lib/utils'
import type { Media } from '@/payload-types'

type Params = { locale: Locale; slug: string }

export async function generateStaticParams() {
  const destinations = await listDestinations('en')
  return routing.locales.flatMap((locale) => destinations.map((d) => ({ locale, slug: d.slug as string })))
}

export async function generateMetadata({ params }: PageProps<'/[locale]/destinations/[slug]'>): Promise<Metadata> {
  const { locale, slug } = (await params) as Params
  const dest = await getDestinationBySlug(slug, locale)
  if (!dest) return {}
  return buildMetadata({
    locale,
    path: `/destinations/${slug}`,
    title: dest.meta?.title || dest.name,
    description: dest.meta?.description || dest.summary,
    image: populated<Media>((dest.meta?.image ?? dest.coverImage) as Media | number),
  })
}

export default async function DestinationPage({ params }: PageProps<'/[locale]/destinations/[slug]'>) {
  const { locale, slug } = (await params) as Params
  setRequestLocale(locale)

  const dest = await getDestinationBySlug(slug, locale)
  if (!dest) notFound()

  const [tours, t, tc] = await Promise.all([
    listTours({ locale, destination: slug, limit: 12 }),
    getTranslations('Destinations'),
    getTranslations('Common'),
  ])
  const cover = populated<Media>(dest.coverImage as Media | number)
  const gallery = populatedList<Media>(dest.gallery as (Media | number)[])

  return (
    <article>
      <header data-hero-top className="relative isolate flex min-h-[65vh] items-end bg-deep text-white">
        <CmsImage media={cover} className="absolute inset-0 -z-20" sizes="100vw" preload />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
        <Container className="pb-10 pt-28">
          <h1 className="font-display text-4xl font-bold text-white sm:text-6xl">{dest.name}</h1>
          {dest.summary && <p className="mt-3 max-w-2xl text-lg text-white/90">{dest.summary}</p>}
        </Container>
      </header>

      <Container className="py-8">
        <Breadcrumbs
          locale={locale}
          items={[
            { name: tc('home'), path: '/' },
            { name: t('title'), path: '/destinations' },
            { name: dest.name, path: `/destinations/${slug}` },
          ]}
        />
        <div className="mt-8 max-w-3xl">
          <RichText data={dest.description} />
        </div>

        {gallery.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
            {gallery.slice(0, 8).map((m) => (
              <CmsImage key={m.id} media={m} className="aspect-square rounded-xl" sizes="(min-width: 768px) 25vw, 50vw" quality={60} />
            ))}
          </div>
        )}

        {tours.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title">{t('toursHere', { name: dest.name })}</h2>
            <TourGrid>
              {tours.map((tour, i) => (
                <TourCard key={tour.id} tour={tour} locale={locale} listId={`destination_${slug}`} index={i} />
              ))}
            </TourGrid>
          </section>
        )}
      </Container>

      <JsonLd data={destinationJsonLd(dest, cover, locale)} />
    </article>
  )
}
