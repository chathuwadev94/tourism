import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/config'
import { Link } from '@/i18n/navigation'
import { getLatestReviews } from '@/lib/data'
import type { ReviewsBlock as ReviewsBlockData, Tour } from '@/payload-types'
import { populated } from '@/lib/utils'

import { RatingStars } from '../ui'
import { BlockSection, stagger } from './BlockSection'

export async function ReviewsBlock({ block, locale }: { block: ReviewsBlockData; locale: Locale }) {
  const [t, tr, reviews] = await Promise.all([
    getTranslations('Home'),
    getTranslations('Review'),
    getLatestReviews(locale, block.limit ?? 3),
  ])
  if (!reviews.length) return null

  return (
    <BlockSection background={block.background} eyebrow={block.eyebrow} heading={block.heading || t('reviewsTitle')} subheading={block.subheading || t('reviewsSubtitle')}>
      <ul className="grid gap-6 md:grid-cols-3">
        {reviews.map((r, i) => {
          const tour = populated<Tour>(r.tour as Tour | number)
          return (
            <li key={r.id} style={stagger(i)} className="reveal card flex flex-col p-7">
              <span className="font-display text-6xl leading-none text-sea-300" aria-hidden>
                &ldquo;
              </span>
              <RatingStars rating={r.rating} label={tr('ratingLabel', { rating: r.rating })} />
              <p className="mt-3 font-semibold text-ink">{r.title}</p>
              <p className="mt-2 line-clamp-5 text-sm text-ink-muted">{r.body}</p>
              <p className="mt-auto pt-4 text-sm font-medium text-ink">
                {r.name}
                {tour?.slug && (
                  <>
                    {' · '}
                    <Link href={`/tours/${tour.slug}`} className="font-normal text-accent hover:underline">
                      {tour.title}
                    </Link>
                  </>
                )}
              </p>
            </li>
          )
        })}
      </ul>
    </BlockSection>
  )
}
