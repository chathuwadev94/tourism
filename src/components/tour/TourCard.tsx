import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/config'
import { Link } from '@/i18n/navigation'
import type { TourCardData } from '@/lib/data'
import type { Media, TripType } from '@/payload-types'
import { formatPrice, populated, populatedList } from '@/lib/utils'

import { CmsImage } from '../media/CmsImage'
import { ArrowIcon, Badge, RatingStars } from '../ui'

/** Tour card (Server Component). select_item analytics fire via data-track attributes. */
export async function TourCard({
  tour,
  locale,
  listId,
  index,
  preloadImage = false,
}: {
  tour: TourCardData
  locale: Locale
  listId: string
  index: number
  preloadImage?: boolean
}) {
  const t = await getTranslations('Tours')
  const tr = await getTranslations('Review')
  const image = populated<Media>(tour.heroImage as Media | number)
  const types = populatedList<TripType>(tour.tripTypes as (TripType | number)[])

  return (
    <article className="reveal card card-hover group flex flex-col" style={{ '--reveal-delay': `${Math.min(index, 6) * 90}ms` } as React.CSSProperties}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <CmsImage
          media={image}
          className="absolute inset-0"
          imgClassName="transition duration-700 group-hover:scale-110"
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
          preload={preloadImage}
          quality={60}
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          <Badge>{t('days', { count: tour.durationDays ?? 1 })}</Badge>
          {types[0] && <Badge>{types[0].name}</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        {tour.ratingCount ? (
          <div className="mb-2 flex items-center gap-1.5 text-xs text-ink-muted">
            <RatingStars rating={tour.ratingAverage ?? 0} label={tr('ratingLabel', { rating: tour.ratingAverage ?? 0 })} />
            <span>
              {tour.ratingAverage} ({tour.ratingCount})
            </span>
          </div>
        ) : null}
        <h3 className="font-display text-xl font-bold leading-snug text-ink">
          <Link
            href={`/tours/${tour.slug}`}
            className="after:absolute after:inset-0"
            data-track="select_item"
            data-track-item-list-id={listId}
            data-track-item-id={String(tour.id)}
            data-track-item-name={tour.title}
            data-track-index={String(index)}
          >
            {tour.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-ink-muted">{tour.summary}</p>
        <div className="mt-auto flex items-end justify-between border-t border-line pt-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-muted">{t('from')}</p>
            <p className="text-lg font-semibold text-ink">
              {formatPrice(tour.startingPrice ?? 0, locale)} <span className="text-sm font-normal text-ink-muted">{t('perPerson')}</span>
            </p>
          </div>
          <span className="arrow-circle" aria-hidden>
            <ArrowIcon />
          </span>
        </div>
      </div>
    </article>
  )
}

export function TourGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
}
