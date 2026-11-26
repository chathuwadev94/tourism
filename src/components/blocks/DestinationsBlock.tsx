import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/config'
import { Link } from '@/i18n/navigation'
import { listDestinations } from '@/lib/data'
import type { Destination, DestinationsBlock as DestinationsBlockData, Media } from '@/payload-types'
import { cn, populated, populatedList } from '@/lib/utils'

import { CmsImage } from '../media/CmsImage'
import { ArrowIcon, PinIcon } from '../ui'
import { BlockSection, stagger } from './BlockSection'

type DestinationCard = Pick<Destination, 'id' | 'name' | 'slug' | 'summary' | 'coverImage'>

/** "Best destinations": hand-picked (ordered in the admin) or all, as a mosaic or grid. */
export async function DestinationsBlock({ block, locale }: { block: DestinationsBlockData; locale: Locale }) {
  const t = await getTranslations('Home')
  const td = await getTranslations('Destinations')
  const limit = block.limit ?? 6
  const destinations: DestinationCard[] =
    block.source === 'manual'
      ? populatedList<Destination>(block.destinations as (Destination | number)[])
      : await listDestinations(locale)
  const items = destinations.slice(0, limit)
  if (!items.length) return null
  const mosaic = block.layout !== 'grid' && items.length >= 3

  return (
    <BlockSection
      background={block.background}
      eyebrow={block.eyebrow}
      heading={block.heading || t('destinationsTitle')}
      subheading={block.subheading || t('destinationsSubtitle')}
      action={
        <Link href="/destinations" className="group inline-flex items-center gap-3 font-semibold text-ink">
          {td('explore')}
          <span className="arrow-circle">
            <ArrowIcon direction="right" />
          </span>
        </Link>
      }
    >
      <ul className={cn('grid gap-4', mosaic ? 'grid-cols-2 lg:auto-rows-[220px] lg:grid-cols-4' : 'grid-cols-2 lg:grid-cols-3')}>
        {items.map((d, i) => {
          const large = mosaic && i === 0
          return (
            <li key={d.id} style={stagger(i)} className={cn('reveal',large && 'col-span-2 lg:row-span-2', !mosaic && 'aspect-[3/2]', mosaic && !large && 'aspect-[4/3] lg:aspect-auto', large && 'aspect-[4/3] lg:aspect-auto')}>
              <Link href={`/destinations/${d.slug}`} className="group relative block h-full overflow-hidden rounded-card shadow-lg shadow-deep/10">
                <CmsImage
                  media={populated<Media>(d.coverImage as Media | number)}
                  className="absolute inset-0"
                  imgClassName="transition duration-700 group-hover:scale-110"
                  sizes={large ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw'}
                  quality={60}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep/80 via-deep/5 to-transparent" aria-hidden />
                <div className={cn('absolute inset-x-5 bottom-5 text-white', large && 'sm:inset-x-7 sm:bottom-7')}>
                  <span className={cn('block font-display font-bold', large ? 'text-2xl sm:text-4xl' : 'text-lg sm:text-xl')}>{d.name}</span>
                  <span className="mt-1 flex items-center gap-1 text-sm text-white/85">
                    <PinIcon /> {d.name}, Sri Lanka
                  </span>
                  {large && d.summary && <span className="mt-2 hidden max-w-md text-sm text-white/80 sm:block">{d.summary}</span>}
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </BlockSection>
  )
}
