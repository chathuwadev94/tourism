import { getFormatter, getTranslations } from 'next-intl/server'

import type { PublicReview } from '@/lib/data'

import { RatingStars } from '../ui'

export async function ReviewList({ reviews }: { reviews: PublicReview[] }) {
  const t = await getTranslations('Review')
  const tt = await getTranslations('Tour')
  const format = await getFormatter()

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <article>
            <header className="flex items-start justify-between gap-3">
              <div>
                <RatingStars rating={r.rating} label={t('ratingLabel', { rating: r.rating })} />
                <h3 className="mt-1 font-semibold text-ink">{r.title}</h3>
              </div>
              {r.travelDate && (
                <time className="shrink-0 text-xs text-ink-muted" dateTime={r.travelDate}>
                  {format.dateTime(new Date(r.travelDate), { month: 'short', year: 'numeric' })}
                </time>
              )}
            </header>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{r.body}</p>
            <p className="mt-3 text-sm font-medium text-ink">
              {r.name}
              {r.country && <span className="font-normal text-ink-muted"> · {r.country}</span>}
            </p>
            {r.adminReply && (
              <div className="mt-3 rounded-xl bg-surface p-3 text-sm text-ink-soft">
                <p className="text-xs font-semibold text-ink-muted">{tt('ownerReply')}</p>
                <p className="mt-1 whitespace-pre-line">{r.adminReply}</p>
              </div>
            )}
          </article>
        </li>
      ))}
    </ul>
  )
}
