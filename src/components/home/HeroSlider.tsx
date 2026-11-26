'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { Link } from '@/i18n/navigation'
import { track } from '@/lib/analytics/events'
import { cn } from '@/lib/utils'
import type { Media } from '@/payload-types'

import { CmsImage } from '../media/CmsImage'
import { ArrowIcon } from '../ui'

export type HeroSlide = {
  id: string
  image: Media
  video?: { url: string; mimeType?: string | null } | null
  /** short greeting in the script font, e.g. "Ayubowan" */
  eyebrow?: string | null
  title: string
  subtitle?: string | null
  ctaLabel?: string | null
  ctaLink?: string | null
}

type NetworkInformation = { saveData?: boolean; effectiveType?: string }

/** Video is only worth it on wide screens, without Data Saver / slow network / reduced motion. */
function subscribeMedia(onChange: () => void) {
  const queries = [window.matchMedia('(min-width: 768px)'), window.matchMedia('(prefers-reduced-motion: reduce)')]
  queries.forEach((q) => q.addEventListener('change', onChange))
  return () => queries.forEach((q) => q.removeEventListener('change', onChange))
}
function readEnvironment() {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  const slowNetwork = Boolean(connection?.saveData || /(^|-)?(2g|3g)$/.test(connection?.effectiveType ?? ''))
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const wide = window.matchMedia('(min-width: 768px)').matches
  // encoded as a string so useSyncExternalStore can compare snapshots
  return `${wide && !slowNetwork && !reducedMotion ? 'video' : 'novideo'}:${reducedMotion ? 'still' : 'motion'}`
}

const VIDEO_FALLBACK_MS = 45_000 // advance even if a clip never fires "ended"

/**
 * Home hero carousel (images + optional videos).
 *
 * Performance:
 *  - Slide 1 image is preloaded (it's the LCP element); other slide images are only mounted
 *    shortly before they are shown, so they don't compete with the first paint.
 *  - <video> is only mounted for the active slide and only when the environment allows it;
 *    the slide image stays underneath as poster/fallback (also for browsers that can't play the format).
 *  - All slide texts are server-rendered in the HTML (crawlable); only slide 1 uses <h1>.
 *
 * Accessibility: WAI-ARIA carousel pattern, pause/play control (WCAG 2.2.2), keyboard arrows,
 * swipe, autoplay off for prefers-reduced-motion, pauses on hover/focus.
 */
export function HeroSlider({
  slides,
  intervalSeconds = 7,
  secondaryCta,
  preloadFirst = true,
  align = 'center',
  wave = true,
}: {
  slides: HeroSlide[]
  intervalSeconds?: number
  align?: 'center' | 'left'
  /** wave edge at the bottom (sea meeting the shore) */
  wave?: boolean
  /** true when the slider is the first block on the page (its first image is then the LCP element) */
  preloadFirst?: boolean
  secondaryCta?: { label: string; href: string }
}) {
  const t = useTranslations('Hero')
  const env = useSyncExternalStore(subscribeMedia, readEnvironment, () => 'novideo:still')
  const canPlayVideo = env.startsWith('video')
  const reducedMotion = env.endsWith('still')

  const [index, setIndex] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  // slides whose media has been mounted (slide 1 immediately, others just-in-time)
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0]))
  const [videoFailed, setVideoFailed] = useState<Set<number>>(() => new Set())
  const [endedIndex, setEndedIndex] = useState<number | null>(null)
  const touchStartX = useRef<number | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const count = slides.length
  const autoplay = count > 1 && !userPaused && !hovered && !reducedMotion

  const goTo = useCallback(
    (next: number) => {
      const i = (next + count) % count
      setIndex(i)
      setEndedIndex(null)
      // mount the target and pre-mount the one after it
      setMounted((prev) => (prev.has(i) && prev.has((i + 1) % count) ? prev : new Set([...prev, i, (i + 1) % count])))
    },
    [count],
  )

  // After the page is idle, warm up slide 2 so the first transition is instant
  useEffect(() => {
    if (count < 2) return
    const warm = () => setMounted((prev) => (prev.has(1) ? prev : new Set([...prev, 1])))
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(warm, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(warm, 2500)
    return () => clearTimeout(id)
  }, [count])

  const activeHasVideo = Boolean(slides[index]?.video?.url) && canPlayVideo && !videoFailed.has(index)

  // Autoplay: image slides use the interval; video slides advance when the clip ends (with a safety timeout)
  useEffect(() => {
    if (!autoplay) return
    const ms = activeHasVideo ? (endedIndex === index ? 800 : VIDEO_FALLBACK_MS) : intervalSeconds * 1000
    const id = setTimeout(() => goTo(index + 1), ms)
    return () => clearTimeout(id)
  }, [autoplay, activeHasVideo, endedIndex, index, intervalSeconds, goTo])

  // The pause button must also stop moving video (WCAG 2.2.2)
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (userPaused) video.pause()
    else if (video.paused && !video.ended) void video.play().catch(() => {})
  }, [userPaused, index])

  if (count === 0) return null

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t('label')}
      // data-hero-top: lets the fixed header sit transparently on top of the slider
      data-hero-top={preloadFirst ? '' : undefined}
      className={cn('relative isolate flex overflow-hidden bg-deep text-white', preloadFirst ? 'min-h-[100svh]' : 'min-h-[80vh]')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') goTo(index + 1)
        if (e.key === 'ArrowLeft') goTo(index - 1)
      }}
      onTouchStart={(e) => (touchStartX.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const start = touchStartX.current
        const end = e.changedTouches[0]?.clientX
        touchStartX.current = null
        if (start == null || end == null || Math.abs(end - start) < 50) return
        goTo(end < start ? index + 1 : index - 1)
      }}
    >
      {slides.map((slide, i) => {
        const active = i === index
        const TitleTag = i === 0 ? 'h1' : 'p'
        const showVideo = active && canPlayVideo && slide.video?.url && !videoFailed.has(i)
        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={t('slideOf', { n: i + 1, total: count })}
            aria-hidden={!active}
            inert={!active}
            className={cn(
              'absolute inset-0 flex transition-opacity duration-1000 ease-out',
              align === 'center' ? 'items-center' : 'items-end',
              active ? 'z-10 opacity-100' : 'z-0 opacity-0',
            )}
          >
            {mounted.has(i) && (
              <CmsImage
                media={slide.image}
                className="absolute inset-0 -z-20"
                imgClassName={cn('transition-transform duration-[8000ms] ease-out', active && !reducedMotion && 'scale-105')}
                sizes="100vw"
                preload={i === 0 && preloadFirst}
                quality={75}
              />
            )}
            {showVideo && (
              <video
                key={slide.video!.url}
                ref={videoRef}
                className="absolute inset-0 -z-10 h-full w-full object-cover opacity-0 transition-opacity duration-700 data-[playing=true]:opacity-100"
                autoPlay
                muted
                playsInline
                preload="auto"
                poster={slide.image.url ?? undefined}
                aria-hidden
                onPlaying={(e) => (e.currentTarget.dataset.playing = 'true')}
                onEnded={() => setEndedIndex(i)}
                onError={() => setVideoFailed((prev) => new Set([...prev, i]))}
              >
                <source src={slide.video!.url} type={slide.video!.mimeType ?? undefined} />
              </video>
            )}
            {/* deep-sea tint: readable text on any photo */}
            <div
              className="absolute inset-0 -z-[5] bg-[linear-gradient(to_top,color-mix(in_oklab,var(--brand-deep)_85%,transparent),color-mix(in_oklab,var(--brand-deep)_25%,transparent)_55%,rgb(0_0_0/0.25))]"
              aria-hidden
            />

            <div className={cn('mx-auto w-full max-w-7xl px-4 pb-32 pt-32 sm:px-6 lg:px-8', align === 'center' && 'text-center')}>
              <div
                className={cn(
                  'transition duration-1000 ease-out',
                  align === 'center' ? 'mx-auto max-w-4xl' : 'max-w-3xl',
                  active ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
                )}
              >
                {slide.eyebrow && (
                  <p className="font-script text-5xl leading-none text-white/90 drop-shadow sm:text-7xl lg:text-8xl">{slide.eyebrow}</p>
                )}
                <TitleTag
                  className={cn(
                    'font-display text-4xl font-bold leading-[1.05] tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-7xl',
                    slide.eyebrow && '-mt-2 sm:-mt-4',
                  )}
                >
                  {slide.title}
                </TitleTag>
                {slide.subtitle && (
                  <p className={cn('mt-6 max-w-2xl text-lg text-white/85 sm:text-xl', align === 'center' && 'mx-auto')}>{slide.subtitle}</p>
                )}
                <div className={cn('mt-10 flex flex-wrap items-center gap-4', align === 'center' && 'justify-center')}>
                  {slide.ctaLabel && slide.ctaLink && (
                    <Link
                      href={slide.ctaLink}
                      className="btn-pill group border border-white/40 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
                      onClick={() =>
                        track('select_promotion', {
                          promotion_id: slide.id,
                          promotion_name: slide.title,
                          creative_slot: `hero_${i + 1}`,
                        })
                      }
                    >
                      <span className="btn-pill__icon bg-white text-deep">
                        <ArrowIcon direction="right" />
                      </span>
                      {slide.ctaLabel}
                    </Link>
                  )}
                  {secondaryCta && (
                    <Link href={secondaryCta.href} className="text-sm font-semibold text-white/90 underline-offset-4 hover:text-white hover:underline">
                      {secondaryCta.label}
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {slide.image.credit && (
              <p className="absolute bottom-16 right-3 max-w-[60%] truncate text-[10px] text-white/55 sm:bottom-20 sm:text-xs">{slide.image.credit}</p>
            )}
          </div>
        )
      })}

      {count > 1 && (
        <div
          className={cn(
            'absolute inset-x-0 bottom-20 z-20 mx-auto flex w-full max-w-7xl items-center gap-3 px-4 sm:bottom-24 sm:px-6 lg:px-8',
            align === 'center' && 'justify-center',
          )}
        >
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            className="hero-control"
            aria-label={userPaused ? t('play') : t('pause')}
          >
            {userPaused ? (
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                <path d="M8 5v14l11-7z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
              </svg>
            )}
          </button>
          <button type="button" onClick={() => goTo(index - 1)} className="hero-control" aria-label={t('previous')}>
            ‹
          </button>
          <ol className="flex items-center gap-2">
            {slides.map((slide, i) => (
              <li key={slide.id}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={t('goTo', { n: i + 1 })}
                  aria-current={i === index ? 'true' : undefined}
                  className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-8 bg-white' : 'w-4 bg-white/50 hover:bg-white/80')}
                />
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => goTo(index + 1)} className="hero-control" aria-label={t('next')}>
            ›
          </button>
        </div>
      )}
      {wave && (
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-12 w-full text-surface sm:h-20"
          aria-hidden
        >
          <path fill="currentColor" opacity="0.45" d="M0 70c160-30 320-46 480-30s320 60 480 58 320-46 480-52v74H0z" />
          <path fill="currentColor" d="M0 92c180-24 360-30 540-12s360 36 540 30 270-24 360-30v40H0z" />
        </svg>
      )}
    </section>
  )
}
