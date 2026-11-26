import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/config'
import { Link } from '@/i18n/navigation'
import { listTripTypes } from '@/lib/data'
import type { Media, TripTypesBlock as TripTypesBlockData } from '@/payload-types'
import { populated } from '@/lib/utils'

import { CmsImage } from '../media/CmsImage'
import { ArrowIcon } from '../ui'
import { BlockSection, stagger } from './BlockSection'

export async function TripTypesBlock({ block, locale }: { block: TripTypesBlockData; locale: Locale }) {
  const [t, types] = await Promise.all([getTranslations('Home'), listTripTypes(locale)])
  if (!types.length) return null

  return (
    <BlockSection
      background={block.background}
      eyebrow={block.eyebrow}
      heading={block.heading || t('tripTypesTitle')}
      subheading={block.subheading || t('tripTypesSubtitle')}
    >
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {types.map((type, i) => (
          <li key={type.id} className="reveal" style={stagger(i)}>
            <Link href={`/tours/type/${type.slug}`} className="group relative block aspect-[3/4] overflow-hidden rounded-card shadow-lg shadow-deep/10">
              <CmsImage
                media={populated<Media>(type.image as Media | number)}
                className="absolute inset-0"
                imgClassName="transition duration-700 group-hover:scale-110"
                sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                quality={60}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/85 via-deep/10 to-transparent" aria-hidden />
              <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 text-white">
                <span className="font-display text-lg font-bold leading-tight sm:text-xl">{type.name}</span>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur transition group-hover:bg-sand-400 group-hover:text-deep">
                  <ArrowIcon />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </BlockSection>
  )
}
