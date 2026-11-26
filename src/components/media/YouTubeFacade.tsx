'use client'

import Image from 'next/image'
import { useState } from 'react'

import { track } from '@/lib/analytics/events'

/**
 * "Facade" pattern: shows a static thumbnail + play button. The YouTube iframe (~1 MB of JS)
 * is only loaded when the visitor clicks play. Uses youtube-nocookie.com for privacy/GDPR.
 */
export function YouTubeFacade({ id, title, playLabel }: { id: string; title: string; playLabel: string }) {
  const [active, setActive] = useState(false)

  if (active) {
    return (
      <iframe
        className="aspect-video w-full rounded-2xl"
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => {
        setActive(true)
        track('video_start', { video_provider: 'youtube', video_title: title })
      }}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-black"
      aria-label={`${playLabel}: ${title}`}
    >
      <Image
        src={`https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`}
        alt=""
        fill
        sizes="(min-width: 1024px) 800px, 100vw"
        className="object-cover opacity-90 transition group-hover:opacity-100"
      />
      <span className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition group-hover:scale-110">
        <svg viewBox="0 0 24 24" className="ml-1 size-7 fill-current" aria-hidden>
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </button>
  )
}
