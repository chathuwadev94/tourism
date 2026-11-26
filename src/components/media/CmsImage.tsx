import Image from 'next/image'

import type { Media } from '@/payload-types'
import { cn } from '@/lib/utils'

type CmsImageProps = {
  media: Media | null | undefined
  /** Required: tells the browser which srcset width to download. e.g. "(min-width: 1024px) 33vw, 100vw" */
  sizes: string
  className?: string
  imgClassName?: string
  /** Only for the single above-the-fold LCP image of a page. */
  preload?: boolean
  quality?: 60 | 75
  /** fill = cover the parent box (parent needs position + size). Default true. */
  fill?: boolean
  alt?: string
}

/**
 * The only way the frontend renders CMS images.
 * - next/image → responsive srcset, AVIF/WebP, lazy loading by default
 * - blur placeholder (generated at upload) → no blank boxes while loading
 * - focal point from the admin → sensible crops at every aspect ratio
 */
export function CmsImage({
  media,
  sizes,
  className,
  imgClassName,
  preload = false,
  quality = 75,
  fill = true,
  alt,
}: CmsImageProps) {
  if (!media?.url || !media.mimeType?.startsWith('image/')) {
    return <div aria-hidden className={cn('img-placeholder', className)} />
  }

  const altText = alt ?? media.alt ?? ''
  const objectPosition = `${media.focalX ?? 50}% ${media.focalY ?? 50}%`
  const common = {
    src: media.url,
    sizes,
    quality,
    preload,
    // preload images are fetched eagerly with high priority; everything else lazy
    loading: preload ? ('eager' as const) : ('lazy' as const),
    placeholder: media.blurDataURL ? ('blur' as const) : ('empty' as const),
    blurDataURL: media.blurDataURL ?? undefined,
  }

  if (fill) {
    return (
      <div className={cn('relative overflow-hidden', className)}>
        <Image {...common} alt={altText} fill className={cn('object-cover', imgClassName)} style={{ objectPosition }} />
      </div>
    )
  }

  return (
    <Image
      {...common}
      alt={altText}
      width={media.width ?? 1600}
      height={media.height ?? 900}
      className={cn('h-auto w-full', className, imgClassName)}
    />
  )
}
