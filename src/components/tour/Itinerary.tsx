import { getTranslations } from 'next-intl/server'

import type { Destination, Media, Tour } from '@/payload-types'
import { populatedList } from '@/lib/utils'

import { CmsImage } from '../media/CmsImage'
import { RichText } from '../ui/RichText'

/**
 * Day-by-day itinerary as native <details> accordions: zero JS, fully crawlable
 * (content is in the HTML even when collapsed), keyboard accessible.
 */
export async function Itinerary({ days }: { days: NonNullable<Tour['itinerary']> }) {
  const t = await getTranslations('Tour')

  return (
    <ol className="relative space-y-3 border-l-2 border-primary-100 pl-6">
      {days.map((day, i) => {
        const destinations = populatedList<Destination>(day.destinations as (Destination | number)[])
        const images = populatedList<Media>(day.images as (Media | number)[])
        return (
          <li key={day.id ?? i} className="relative">
            <span className="absolute -left-[33px] top-4 flex size-4 items-center justify-center rounded-full bg-primary-600 ring-4 ring-white" aria-hidden />
            <details className="group rounded-2xl bg-white ring-1 ring-line open:shadow-sm" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-4 [&::-webkit-details-marker]:hidden">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">{t('day', { n: i + 1 })}</p>
                  <h3 className="font-semibold text-ink">{day.title}</h3>
                  {destinations.length > 0 && <p className="text-sm text-ink-muted">{destinations.map((d) => d.name).join(' · ')}</p>}
                </div>
                <svg viewBox="0 0 20 20" className="mt-1 size-5 shrink-0 fill-stone-400 transition group-open:rotate-180" aria-hidden>
                  <path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" />
                </svg>
              </summary>
              <div className="space-y-4 px-4 pb-5">
                <RichText data={day.description} className="prose-sm" />
                {day.activities && day.activities.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {day.activities.map((a) => (
                      <li key={a.id} className="rounded-full bg-sea-50 px-3 py-1 text-xs font-medium text-primary-800">
                        {a.text}
                      </li>
                    ))}
                  </ul>
                )}
                <dl className="grid gap-2 text-sm sm:grid-cols-3">
                  {day.accommodation && (
                    <div>
                      <dt className="text-ink-muted">{t('accommodation')}</dt>
                      <dd className="font-medium text-ink">{day.accommodation}</dd>
                    </div>
                  )}
                  {day.meals && day.meals.length > 0 && (
                    <div>
                      <dt className="text-ink-muted">{t('meals')}</dt>
                      <dd className="font-medium text-ink">{day.meals.map((m) => t(m)).join(', ')}</dd>
                    </div>
                  )}
                  {day.travelTime && (
                    <div>
                      <dt className="text-ink-muted">{t('travelTime')}</dt>
                      <dd className="font-medium text-ink">{day.travelTime}</dd>
                    </div>
                  )}
                </dl>
                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {images.slice(0, 3).map((img) => (
                      <CmsImage key={img.id} media={img} className="aspect-[4/3] rounded-lg" sizes="(min-width: 1024px) 220px, 33vw" quality={60} />
                    ))}
                  </div>
                )}
              </div>
            </details>
          </li>
        )
      })}
    </ol>
  )
}
