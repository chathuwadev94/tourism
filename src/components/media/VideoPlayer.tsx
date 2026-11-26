'use client'

import { useRef } from 'react'

import { track } from '@/lib/analytics/events'

/**
 * Uploaded video clip. `preload="none"`: nothing is downloaded until the visitor presses play,
 * only the poster image is shown.
 */
export function VideoPlayer({ src, poster, title, mimeType }: { src: string; poster?: string; title: string; mimeType?: string }) {
  const started = useRef(false)
  return (
    <video
      className="aspect-video w-full rounded-2xl bg-black object-cover"
      controls
      playsInline
      preload="none"
      poster={poster}
      aria-label={title}
      onPlay={() => {
        if (started.current) return
        started.current = true
        track('video_start', { video_provider: 'upload', video_title: title })
      }}
    >
      <source src={src} type={mimeType ?? 'video/mp4'} />
    </video>
  )
}
