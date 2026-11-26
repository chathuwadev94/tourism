'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'

import type { Media } from '@/payload-types'

// The lightbox code is only downloaded when someone actually opens a photo
const Lightbox = dynamic(() => import('./Lightbox').then((m) => m.Lightbox), { ssr: false })

/**
 * Photo grid. Thumbnails are server-rendered children (next/image, lazy) passed in as `thumbs`,
 * this wrapper only adds the click → lightbox behaviour.
 */
export function Gallery({
  images,
  thumbs,
  labels,
}: {
  images: Pick<Media, 'url' | 'alt' | 'width' | 'height'>[]
  thumbs: React.ReactNode[]
  labels: { open: string; close: string; next: string; previous: string }
}) {
  const [index, setIndex] = useState<number | null>(null)

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {thumbs.map((thumb, i) => (
          <li key={i} className={i === 0 ? 'col-span-2 row-span-2' : undefined}>
            <button
              type="button"
              className="block h-full w-full overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2"
              onClick={() => setIndex(i)}
              aria-label={`${labels.open}: ${images[i]?.alt ?? ''}`}
            >
              {thumb}
            </button>
          </li>
        ))}
      </ul>
      {index !== null && <Lightbox images={images} index={index} onIndexChange={setIndex} onClose={() => setIndex(null)} labels={labels} />}
    </>
  )
}
