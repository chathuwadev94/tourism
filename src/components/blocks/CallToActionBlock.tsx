import { Link } from '@/i18n/navigation'
import type { CallToActionBlock as CallToActionBlockData, Media } from '@/payload-types'
import { isImage, populated } from '@/lib/utils'

import { CmsImage } from '../media/CmsImage'
import { ArrowIcon, Highlight, Section } from '../ui'

/** Lagoon-gradient banner (or photo with deep-sea tint) with a pill button. */
export function CallToActionBlock({ block }: { block: CallToActionBlockData }) {
  const image = populated<Media>(block.image as Media | number)
  return (
    <Section>
      <div className="reveal tone-dark relative isolate overflow-hidden rounded-card bg-gradient-to-br from-sea-600 via-primary-700 to-deep px-6 py-16 text-center sm:px-16 sm:py-20">
        {isImage(image) && (
          <>
            <CmsImage media={image} className="absolute inset-0 -z-20" sizes="(min-width: 1280px) 1216px, 100vw" quality={60} />
            <div className="absolute inset-0 -z-10 bg-gradient-to-br from-sea-700/80 via-primary-800/75 to-deep/90" aria-hidden />
          </>
        )}
        {/* decorative sun & ripples */}
        <span className="animate-float-slow absolute -right-10 -top-10 size-40 rounded-full bg-sand-400/30 blur-2xl" aria-hidden />
        <span className="absolute -bottom-16 -left-10 size-56 rounded-full border border-white/10" aria-hidden />
        <span className="absolute -bottom-24 -left-20 size-80 rounded-full border border-white/5" aria-hidden />

        <h2 className="mx-auto max-w-3xl font-display text-3xl font-bold text-white sm:text-5xl">
          <Highlight text={block.title} />
        </h2>
        {block.body && <p className="mx-auto mt-5 max-w-2xl text-lg text-white/85">{block.body}</p>}
        {block.buttonLabel && block.buttonLink && (
          <Link href={block.buttonLink} className="btn-pill group mt-10 bg-white text-deep shadow-xl hover:bg-sand-100">
            <span className="btn-pill__icon bg-primary-600 text-white">
              <ArrowIcon direction="right" />
            </span>
            {block.buttonLabel}
          </Link>
        )}
      </div>
    </Section>
  )
}
