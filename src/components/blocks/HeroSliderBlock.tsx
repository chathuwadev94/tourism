import { getTranslations } from 'next-intl/server'

import type { HeroSliderBlock as HeroSliderBlockData, Media } from '@/payload-types'
import { isImage, isVideo, populated } from '@/lib/utils'

import { type HeroSlide, HeroSlider } from '../home/HeroSlider'

export async function HeroSliderBlock({ block, isFirst }: { block: HeroSliderBlockData; isFirst: boolean }) {
  const t = await getTranslations('Home')
  // Only slides with a usable image; video only when it really is a video file
  const slides: HeroSlide[] = (block.slides ?? []).flatMap((slide, i) => {
    const image = populated<Media>(slide.image as Media | number)
    const video = populated<Media>(slide.video as Media | number)
    if (!isImage(image)) return []
    return [
      {
        id: slide.id ?? String(i),
        image,
        video: isVideo(video) ? { url: video.url!, mimeType: video.mimeType } : null,
        eyebrow: slide.eyebrow,
        title: slide.title,
        subtitle: slide.subtitle,
        ctaLabel: slide.ctaLabel,
        ctaLink: slide.ctaLink,
      },
    ]
  })
  if (!slides.length) return null

  return (
    <HeroSlider
      slides={slides}
      intervalSeconds={block.interval ?? 7}
      preloadFirst={isFirst}
      align={block.align === 'left' ? 'left' : 'center'}
      wave={block.wave !== false}
      secondaryCta={{ label: t('heroSecondary'), href: '/tailor-made' }}
    />
  )
}
