import { getFormatter, getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/config'
import { Link } from '@/i18n/navigation'
import { listActiveOffers, type OfferData } from '@/lib/data'
import type { Media, Offer, OffersBlock as OffersBlockData, Tour } from '@/payload-types'
import { populated, populatedList } from '@/lib/utils'

import { CmsImage } from '../media/CmsImage'
import { ArrowIcon } from '../ui'
import { BlockSection, stagger } from './BlockSection'

/** Hand-picked offers still have to be active and inside their date range. */
function filterActive(offers: Offer[]) {
  const now = Date.now()
  return offers.filter(
    (offer) =>
      offer.active !== false &&
      (!offer.validUntil || new Date(offer.validUntil).getTime() >= now) &&
      (!offer.validFrom || new Date(offer.validFrom).getTime() <= now),
  )
}

/** Special offers: hand-picked in the block, or all active offers. Expired offers never show. */
export async function OffersBlock({ block, locale }: { block: OffersBlockData; locale: Locale }) {
  const limit = block.limit ?? 3
  const picked = populatedList<Offer>(block.offers as (Offer | number)[])
  const offers: OfferData[] = picked.length
    ? (filterActive(picked).slice(0, limit) as OfferData[])
    : await listActiveOffers(locale, limit)
  if (!offers.length) return null

  const [t, format] = await Promise.all([getTranslations('Offers'), getFormatter()])

  return (
    <BlockSection background={block.background ?? 'tinted'} eyebrow={block.eyebrow} heading={block.heading || t('title')} subheading={block.subheading || t('subtitle')}>
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {offers.map((offer, i) => {
          const tour = populated<Tour>(offer.tour as Tour | number)
          const href = tour?.slug ? `/tours/${tour.slug}` : offer.link
          return (
            <li key={offer.id} style={stagger(i)} className="reveal card card-hover group flex flex-col">
              <div className="relative aspect-[16/10]">
                <CmsImage
                  media={populated<Media>(offer.image as Media | number)}
                  className="absolute inset-0"
                  imgClassName="transition duration-500 group-hover:scale-105"
                  sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                  quality={60}
                />
                {offer.badge && (
                  <span className="absolute left-4 top-4 rounded-full bg-sand-400 px-3.5 py-1.5 text-sm font-bold text-deep shadow-lg">
                    {offer.badge}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-xl font-bold text-ink">
                  {href ? (
                    <Link href={href} className="after:absolute after:inset-0">
                      {offer.title}
                    </Link>
                  ) : (
                    offer.title
                  )}
                </h3>
                {offer.description && <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{offer.description}</p>}
                <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4 text-sm">
                  <div>
                    {offer.priceNote && <p className="font-semibold text-accent">{offer.priceNote}</p>}
                    {offer.validUntil && (
                    <p className="text-ink-muted">
                      {t('validUntil', { date: format.dateTime(new Date(offer.validUntil), { day: 'numeric', month: 'short', year: 'numeric' }) })}
                    </p>
                    )}
                  </div>
                  {href && (
                    <span className="arrow-circle" aria-hidden>
                      <ArrowIcon />
                    </span>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </BlockSection>
  )
}
