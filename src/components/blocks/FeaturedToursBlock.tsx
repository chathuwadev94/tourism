import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/config'
import { Link } from '@/i18n/navigation'
import { listTours, type TourCardData } from '@/lib/data'
import type { FeaturedToursBlock as FeaturedToursBlockData, Tour, TripType } from '@/payload-types'
import { populated, populatedList } from '@/lib/utils'

import { TrackEvent } from '../analytics/TrackEvent'
import { TourCard, TourGrid } from '../tour/TourCard'
import { ArrowIcon, plainText } from '../ui'
import { BlockSection } from './BlockSection'

async function resolveTours(block: FeaturedToursBlockData, locale: Locale): Promise<TourCardData[]> {
  const limit = block.limit ?? 6
  if (block.source === 'manual') {
    return populatedList<Tour>(block.tours as (Tour | number)[])
      .filter((tour) => tour._status === 'published')
      .slice(0, limit) as TourCardData[]
  }
  if (block.source === 'tripType') {
    const type = populated<TripType>(block.tripType as TripType | number)
    return type?.slug ? listTours({ locale, type: type.slug, limit }) : []
  }
  return listTours({ locale, featured: true, limit })
}

export async function FeaturedToursBlock({ block, locale, index }: { block: FeaturedToursBlockData; locale: Locale; index: number }) {
  const [t, tours] = await Promise.all([getTranslations('Home'), resolveTours(block, locale)])
  if (!tours.length) return null
  const listId = `home_tours_${index}`

  return (
    <BlockSection
      background={block.background ?? 'white'}
      eyebrow={block.eyebrow}
      heading={block.heading || t('featuredTitle')}
      subheading={block.subheading || t('featuredSubtitle')}
      action={
        block.showViewAll !== false ? (
          <Link href="/tours" className="group inline-flex items-center gap-3 font-semibold text-ink">
            {t('viewAllTours')}
            <span className="arrow-circle">
              <ArrowIcon direction="right" />
            </span>
          </Link>
        ) : undefined
      }
    >
      <TourGrid>
        {tours.map((tour, i) => (
          <TourCard key={tour.id} tour={tour} locale={locale} listId={listId} index={i} />
        ))}
      </TourGrid>
      <TrackEvent
        event="view_item_list"
        params={{
          item_list_id: listId,
          item_list_name: plainText(block.heading || t('featuredTitle')),
          items: tours.map((tour, i) => ({ item_id: String(tour.id), item_name: tour.title, price: tour.startingPrice, index: i })),
        }}
      />
    </BlockSection>
  )
}
