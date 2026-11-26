'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'

import type { Media } from '@/payload-types'

/** Accessible full-screen photo viewer using the native <dialog> element (focus trap + Esc for free). */
export function Lightbox({
  images,
  index,
  onIndexChange,
  onClose,
  labels,
}: {
  images: Pick<Media, 'url' | 'alt' | 'width' | 'height'>[]
  index: number
  onIndexChange: (i: number) => void
  onClose: () => void
  labels: { close: string; next: string; previous: string }
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const image = images[index]
  const go = (delta: number) => onIndexChange((index + delta + images.length) % images.length)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!image?.url) return null

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white backdrop:bg-black/80"
    >
      <div className="relative flex h-full w-full items-center justify-center">
        <Image
          key={image.url}
          src={image.url}
          alt={image.alt ?? ''}
          fill
          sizes="100vw"
          className="object-contain p-4 sm:p-12"
        />
        <button type="button" onClick={() => ref.current?.close()} className="lightbox-btn right-4 top-4" aria-label={labels.close}>
          ✕
        </button>
        {images.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} className="lightbox-btn left-4 top-1/2 -translate-y-1/2" aria-label={labels.previous}>
              ‹
            </button>
            <button type="button" onClick={() => go(1)} className="lightbox-btn right-4 top-1/2 -translate-y-1/2" aria-label={labels.next}>
              ›
            </button>
          </>
        )}
        <p className="absolute inset-x-0 bottom-4 text-center text-sm text-white/80">
          {index + 1} / {images.length} {image.alt ? `· ${image.alt}` : ''}
        </p>
      </div>
    </dialog>
  )
}
