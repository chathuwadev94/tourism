import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { TrackEvent } from '@/components/analytics/TrackEvent'
import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { LazyReviewForm } from '@/components/forms/LazyReviewForm'
import { CmsImage } from '@/components/media/CmsImage'
import { Gallery } from '@/components/media/Gallery'
import { VideoPlayer } from '@/components/media/VideoPlayer'
import { YouTubeFacade } from '@/components/media/YouTubeFacade'
import { JsonLd } from '@/components/seo/JsonLd'
import { Itinerary } from '@/components/tour/Itinerary'
import { ReviewList } from '@/components/tour/ReviewList'
import { TourCard, TourGrid } from '@/components/tour/TourCard'
import { Badge, Container, RatingStars } from '@/components/ui'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { RichText } from '@/components/ui/RichText'
import { WhatsAppIcon, WhatsAppLink } from '@/components/ui/WhatsAppLink'
import type { Locale } from '@/i18n/config'
import { routing } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { getSiteSettings, getTourBySlug, getTourReviews, getTourSlugs, type TourCardData } from '@/lib/data'
import { faqJsonLd, tourJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { formatPrice, isVideo, populated, populatedList } from '@/lib/utils'
import type { Destination, Media, Tour, TripType } from '@/payload-types'

type Params = { locale: Locale; slug: string }

/** Pre-render every published tour in every language at build time; new tours render on first visit (ISR). */
export async function generateStaticParams() {
  const slugs = await getTourSlugs()
  return routing.locales.flatMap((locale) => slugs.map(({ slug }) => ({ locale, slug })))
}

export async function generateMetadata({ params }: PageProps<'/[locale]/tours/[slug]'>): Promise<Metadata> {
  const { locale, slug } = (await params) as Params
  const tour = await getTourBySlug(slug, locale)
  if (!tour) return {}
  return buildMetadata({
    locale,
    path: `/tours/${slug}`,
    title: tour.meta?.title || tour.title,
    description: tour.meta?.description || tour.summary,
    image: populated<Media>((tour.meta?.image ?? tour.heroImage) as Media | number),
  })
}

export default async function TourPage({ params }: PageProps<'/[locale]/tours/[slug]'>) {
  const { locale, slug } = (await params) as Params
  setRequestLocale(locale)

  const tour = await getTourBySlug(slug, locale)
  if (!tour) notFound()

  const [reviews, settings, t, tt, tr, tc] = await Promise.all([
    getTourReviews(tour.id),
    getSiteSettings(locale),
    getTranslations('Tour'),
    getTranslations('Tours'),
    getTranslations('Review'),
    getTranslations('Common'),
  ])

  const hero = populated<Media>(tour.heroImage as Media | number)
  const gallery = populatedList<Media>(tour.gallery as (Media | number)[]).filter((m) => m.mimeType?.startsWith('image/'))
  const tripTypes = populatedList<TripType>(tour.tripTypes as (TripType | number)[])
  const destinations = populatedList<Destination>(tour.destinations as (Destination | number)[])
  const related = populatedList<Tour>(tour.relatedTours as (Tour | number)[]).filter((r) => r._status === 'published')
  const videoFile = populated<Media>(tour.video?.file as Media | number)
  const analyticsItem = {
    item_id: String(tour.id),
    item_name: tour.title,
    item_category: tripTypes[0]?.name,
    price: tour.startingPrice,
  }

  return (
    <article>
      {/* HERO (LCP image preloaded) */}
      <header data-hero-top className="relative isolate flex min-h-[72vh] items-end bg-deep text-white">
        <CmsImage media={hero} className="absolute inset-0 -z-20" sizes="100vw" preload />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-deep/90 via-deep/30 to-black/30" aria-hidden />
        <Container className="pb-10 pt-28">
          <div className="mb-3 flex flex-wrap gap-2">
            {tripTypes.map((type) => (
              <Link key={type.id} href={`/tours/type/${type.slug}`}>
                <Badge>{type.name}</Badge>
              </Link>
            ))}
          </div>
          <h1 className="max-w-4xl font-display text-4xl font-bold leading-tight text-white sm:text-6xl">{tour.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-white/90">
            <span>
              {tt('days', { count: tour.durationDays })}
              {tour.durationNights ? ` / ${tt('nights', { count: tour.durationNights })}` : ''}
            </span>
            {tour.ratingCount ? (
              <a href="#reviews" className="flex items-center gap-2 hover:underline">
                <RatingStars rating={tour.ratingAverage ?? 0} label={tr('ratingLabel', { rating: tour.ratingAverage ?? 0 })} />
                {tour.ratingAverage} · {t('reviewsCount', { count: tour.ratingCount })}
              </a>
            ) : null}
            <span>
              {tt('from')} <strong className="text-white">{formatPrice(tour.startingPrice, locale)}</strong> {tt('perPerson')}
            </span>
          </div>
        </Container>
      </header>

      <Container className="py-8">
        <Breadcrumbs
          locale={locale}
          items={[
            { name: tc('home'), path: '/' },
            { name: tt('listTitle'), path: '/tours' },
            { name: tour.title, path: `/tours/${slug}` },
          ]}
        />
      </Container>

      <Container className="grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-14">
          {/* OVERVIEW */}
          <section aria-labelledby="overview">
            <h2 id="overview" className="section-title">
              {t('overview')}
            </h2>
            <p className="text-lg text-ink-soft">{tour.summary}</p>
            <RichText data={tour.description} className="mt-4" />

            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-white p-5 ring-1 ring-line sm:grid-cols-4">
              <Fact label={t('duration')} value={tt('days', { count: tour.durationDays })} />
              {tour.groupSizeMax ? <Fact label={t('groupSize')} value={`${tour.groupSizeMin ?? 1}–${tour.groupSizeMax}`} /> : null}
              {tour.difficulty ? <Fact label={t('difficulty')} value={t(`difficulty_${tour.difficulty}`)} /> : null}
              {destinations.length > 0 && <Fact label={t('destinations')} value={String(destinations.length)} />}
            </dl>

            {tour.highlights && tour.highlights.length > 0 && (
              <>
                <h3 className="mt-8 font-semibold text-ink">{t('highlights')}</h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {tour.highlights.map((h) => (
                    <li key={h.id} className="flex gap-2 text-ink-soft">
                      <span className="text-primary-600" aria-hidden>✓</span>
                      {h.text}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {/* GALLERY: thumbnails server-rendered & lazy, lightbox JS loaded on click */}
          {gallery.length > 0 && (
            <section aria-labelledby="gallery">
              <h2 id="gallery" className="section-title">
                {t('gallery')}
              </h2>
              <Gallery
                images={gallery.map((m) => ({ url: m.url, alt: m.alt, width: m.width, height: m.height }))}
                labels={{ open: t('openPhoto'), close: t('close'), next: t('next'), previous: t('previous') }}
                thumbs={gallery.map((m, i) => (
                  <CmsImage
                    key={m.id}
                    media={m}
                    className="aspect-square h-full w-full"
                    sizes={i === 0 ? '(min-width: 1024px) 400px, 100vw' : '(min-width: 1024px) 200px, 50vw'}
                    quality={60}
                  />
                ))}
              />
            </section>
          )}

          {/* VIDEO: nothing downloads until play is pressed */}
          {tour.video?.source === 'youtube' && tour.video.youtubeId && (
            <section aria-labelledby="video">
              <h2 id="video" className="section-title">
                {t('video')}
              </h2>
              <YouTubeFacade id={tour.video.youtubeId} title={tour.title} playLabel={t('play')} />
            </section>
          )}
          {tour.video?.source === 'upload' && isVideo(videoFile) && (
            <section aria-labelledby="video">
              <h2 id="video" className="section-title">
                {t('video')}
              </h2>
              <VideoPlayer src={videoFile.url!} mimeType={videoFile.mimeType ?? undefined} poster={hero?.url ?? undefined} title={tour.title} />
            </section>
          )}

          {/* ITINERARY */}
          {tour.itinerary && tour.itinerary.length > 0 && (
            <section aria-labelledby="itinerary">
              <h2 id="itinerary" className="section-title">
                {t('itinerary')}
              </h2>
              <Itinerary days={tour.itinerary} />
            </section>
          )}

          {/* INCLUDED / EXCLUDED */}
          {(tour.inclusions?.length || tour.exclusions?.length) && (
            <section className="grid gap-8 sm:grid-cols-2">
              {tour.inclusions && tour.inclusions.length > 0 && (
                <div>
                  <h2 className="section-title">{t('included')}</h2>
                  <ul className="space-y-2">
                    {tour.inclusions.map((x) => (
                      <li key={x.id} className="flex gap-2 text-ink-soft">
                        <span className="text-primary-600" aria-hidden>✓</span>
                        {x.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {tour.exclusions && tour.exclusions.length > 0 && (
                <div>
                  <h2 className="section-title">{t('excluded')}</h2>
                  <ul className="space-y-2">
                    {tour.exclusions.map((x) => (
                      <li key={x.id} className="flex gap-2 text-ink-soft">
                        <span className="text-red-500" aria-hidden>✕</span>
                        {x.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* PRICING */}
          {tour.priceTiers && tour.priceTiers.length > 0 && (
            <section aria-labelledby="pricing">
              <h2 id="pricing" className="section-title">
                {t('pricing')}
              </h2>
              <div className="overflow-hidden rounded-2xl ring-1 ring-line">
                <table className="w-full bg-white text-left text-sm">
                  <tbody className="divide-y divide-stone-100">
                    {tour.priceTiers.map((tier) => (
                      <tr key={tier.id}>
                        <th scope="row" className="px-4 py-3 font-medium text-ink-soft">
                          {tier.label}
                        </th>
                        <td className="px-4 py-3 text-right font-semibold text-ink">
                          {formatPrice(tier.pricePerPerson, locale)} <span className="font-normal text-ink-muted">{tt('perPerson')}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-ink-muted">{t('pricingNote')}</p>
            </section>
          )}

          {/* FAQ */}
          {tour.faqs && tour.faqs.length > 0 && (
            <section aria-labelledby="faqs">
              <h2 id="faqs" className="section-title">
                {t('faqs')}
              </h2>
              <div className="divide-y divide-stone-200 rounded-2xl bg-white ring-1 ring-line">
                {tour.faqs.map((f) => (
                  <details key={f.id} className="group p-4">
                    <summary className="cursor-pointer list-none font-medium text-ink [&::-webkit-details-marker]:hidden">
                      {f.question}
                    </summary>
                    <p className="mt-2 whitespace-pre-line text-ink-soft">{f.answer}</p>
                  </details>
                ))}
              </div>
              <JsonLd data={faqJsonLd(tour.faqs)} />
            </section>
          )}

          {/* REVIEWS */}
          <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h2 id="reviews-title" className="section-title mb-0">
                {t('reviews')}{' '}
                {tour.ratingCount ? (
                  <span className="text-base font-normal text-ink-muted">
                    ({tour.ratingAverage} / 5 · {t('reviewsCount', { count: tour.ratingCount })})
                  </span>
                ) : null}
              </h2>
            </div>
            {reviews.length > 0 ? <ReviewList reviews={reviews} /> : <p className="text-ink-muted">{t('noReviews')}</p>}
            <div className="mt-6">
              <LazyReviewForm tourId={tour.id} buttonLabel={t('writeReview')} />
            </div>
          </section>
        </div>

        {/* BOOKING SIDEBAR (sticky on desktop) */}
        <aside className="lg:sticky lg:top-24 lg:self-start" id="book">
          <div className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-line">
            <p className="text-sm text-ink-muted">{tt('from')}</p>
            <p className="text-3xl font-semibold text-ink">
              {formatPrice(tour.startingPrice, locale)} <span className="text-base font-normal text-ink-muted">{tt('perPerson')}</span>
            </p>
            <h2 className="mt-5 font-display text-xl font-semibold text-ink">{t('bookTitle')}</h2>
            <p className="mb-5 mt-1 text-sm text-ink-muted">{t('bookSubtitle')}</p>
            <EnquiryForm type="tour" variant="compact" tour={{ id: tour.id, title: tour.title, price: tour.startingPrice }} />
            <WhatsAppLink
              number={settings?.whatsapp}
              message={t('whatsappMessage', { tour: tour.title })}
              location="tour_sidebar"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#128C7E] hover:bg-[#25D366]/10"
            >
              <WhatsAppIcon className="size-5" />
              {t('whatsapp')}
            </WhatsAppLink>
          </div>
        </aside>
      </Container>

      {/* RELATED */}
      {related.length > 0 && (
        <Container className="mt-20">
          <h2 className="section-title">{t('relatedTours')}</h2>
          <TourGrid>
            {related.map((r, i) => (
              <TourCard key={r.id} tour={r as TourCardData} locale={locale} listId="related" index={i} />
            ))}
          </TourGrid>
        </Container>
      )}

      <TrackEvent event="view_item" params={{ currency: 'USD', value: tour.startingPrice, items: [analyticsItem] }} />
      <JsonLd data={tourJsonLd(tour, reviews, locale)} />
    </article>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-ink-muted">{label}</dt>
      <dd className="mt-0.5 font-semibold text-ink">{value}</dd>
    </div>
  )
}
