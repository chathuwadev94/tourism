import { Fragment } from 'react'

import type { Locale } from '@/i18n/config'
import type { Page } from '@/payload-types'

import { CallToActionBlock } from './CallToActionBlock'
import { ContentBlock } from './ContentBlock'
import { DestinationsBlock } from './DestinationsBlock'
import { FeaturedToursBlock } from './FeaturedToursBlock'
import { HeroSliderBlock } from './HeroSliderBlock'
import { OffersBlock } from './OffersBlock'
import { ReviewsBlock } from './ReviewsBlock'
import { TripTypesBlock } from './TripTypesBlock'
import { WhyUsBlock } from './WhyUsBlock'

export type LayoutBlock = NonNullable<Page['layout']>[number]

/**
 * Renders CMS blocks in the order chosen in the admin. Each block is an async Server Component
 * that loads its own (cached) data; React renders sibling blocks in parallel.
 */
export function RenderBlocks({ blocks, locale }: { blocks: LayoutBlock[]; locale: Locale }) {
  const visible = blocks.filter((b) => !b.hidden)
  return (
    <>
      {visible.map((block, index) => {
        const key = block.id ?? `${block.blockType}-${index}`
        switch (block.blockType) {
          case 'heroSlider':
            return <HeroSliderBlock key={key} block={block} isFirst={index === 0} />
          case 'tripTypes':
            return <TripTypesBlock key={key} block={block} locale={locale} />
          case 'featuredTours':
            return <FeaturedToursBlock key={key} block={block} locale={locale} index={index} />
          case 'destinations':
            return <DestinationsBlock key={key} block={block} locale={locale} />
          case 'offers':
            return <OffersBlock key={key} block={block} locale={locale} />
          case 'whyUs':
            return <WhyUsBlock key={key} block={block} />
          case 'reviews':
            return <ReviewsBlock key={key} block={block} locale={locale} />
          case 'callToAction':
            return <CallToActionBlock key={key} block={block} />
          case 'content':
            return <ContentBlock key={key} block={block} />
          default:
            return <Fragment key={key} />
        }
      })}
    </>
  )
}

/** Used when no published "home" page exists yet, so the site never shows an empty home page. */
export const defaultHomeLayout: LayoutBlock[] = [
  { blockType: 'tripTypes', id: 'default-trip-types' },
  { blockType: 'featuredTours', id: 'default-tours', source: 'featured', limit: 6 },
  { blockType: 'whyUs', id: 'default-why' },
  { blockType: 'destinations', id: 'default-destinations', source: 'all', limit: 6, layout: 'mosaic' },
  { blockType: 'offers', id: 'default-offers', limit: 3 },
  { blockType: 'reviews', id: 'default-reviews', limit: 3 },
]
