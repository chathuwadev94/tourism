import { getTranslations } from 'next-intl/server'

import { TrackEvent } from '@/components/analytics/TrackEvent'
import { TourCard, TourGrid } from '@/components/tour/TourCard'
import { TourFilters } from '@/components/tour/TourFilters'
import { JsonLd } from '@/components/seo/JsonLd'
import type { Locale } from '@/i18n/config'
import { Link } from '@/i18n/navigation'
import { type DurationFilter, listDestinations, listTours, listTripTypes, type TourSort } from '@/lib/data'
import { itemListJsonLd } from '@/lib/seo/jsonld'
import { localizedPath } from '@/lib/seo/metadata'

const SORTS: TourSort[] = ['recommended', 'price-asc', 'price-desc', 'duration', 'rating']
const DURATIONS: DurationFilter[] = ['short', 'medium', 'long']

type SearchParams = Record<string, string | string[] | undefined>

const pick = (sp: SearchParams, key: string) => {
  const v = sp[key]
  return typeof v === 'string' && v.length <= 80 ? v : undefined
}

/** Shared by /tours and /tours/type/[slug]. Validates query params before they reach the DB. */
export async function TourListing({
  locale,
  searchParams,
  basePath,
  fixedType,
}: {
  locale: Locale
  searchParams: SearchParams
  basePath: string
  fixedType?: string
}) {
  const t = await getTranslations('Tours')
  const nav = await getTranslations('Nav')
  const sortParam = pick(searchParams, 'sort') as TourSort | undefined
  const durationParam = pick(searchParams, 'duration') as DurationFilter | undefined
  const filters = {
    type: fixedType ?? pick(searchParams, 'type'),
    destination: pick(searchParams, 'destination'),
    duration: durationParam && DURATIONS.includes(durationParam) ? durationParam : undefined,
    sort: sortParam && SORTS.includes(sortParam) ? sortParam : undefined,
  }

  const [tours, tripTypes, destinations] = await Promise.all([
    listTours({ locale, ...filters }),
    listTripTypes(locale),
    listDestinations(locale),
  ])
  const listId = fixedType ? `type_${fixedType}` : 'tours'

  return (
    <>
      <TourFilters
        action={localizedPath(basePath, locale)}
        hideType={Boolean(fixedType)}
        current={filters}
        tripTypes={tripTypes.map((x) => ({ value: x.slug ?? '', label: x.name }))}
        destinations={destinations.map((x) => ({ value: x.slug ?? '', label: x.name }))}
      />

      <p className="mb-6 mt-8 text-sm text-ink-muted" aria-live="polite">
        {t('results', { count: tours.length })}
      </p>

      {tours.length > 0 ? (
        <TourGrid>
          {tours.map((tour, i) => (
            // first row images are likely above the fold on desktop
            <TourCard key={tour.id} tour={tour} locale={locale} listId={listId} index={i} preloadImage={i === 0} />
          ))}
        </TourGrid>
      ) : (
        <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-line">
          <p className="text-ink-soft">{t('noResults')}</p>
          <Link href="/tailor-made" className="btn-primary mt-6">
            {nav('tailorMade')} →
          </Link>
        </div>
      )}

      <TrackEvent
        event="view_item_list"
        params={{
          item_list_id: listId,
          item_list_name: listId,
          items: tours.map((tour, i) => ({ item_id: String(tour.id), item_name: tour.title, price: tour.startingPrice, index: i })),
        }}
      />
      <JsonLd data={itemListJsonLd(tours.map((x) => ({ name: x.title, path: `/tours/${x.slug}` })), locale)} />
    </>
  )
}
