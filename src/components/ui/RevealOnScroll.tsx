'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Adds `.is-visible` to `.reveal` elements when they scroll into view (one shared observer).
 * The hiding CSS only applies once `html.reveal-ready` is set here, so without JS everything
 * stays visible. Disabled via CSS for prefers-reduced-motion and when animations are off in the CMS.
 */
export function RevealOnScroll() {
  const pathname = usePathname()

  useEffect(() => {
    const root = document.documentElement
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    const observe = () =>
      document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => observer.observe(el))
    // Elements already in view on load are revealed immediately (no flash of hidden content)
    document.querySelectorAll('.reveal').forEach((el) => {
      const r = el.getBoundingClientRect()
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-visible')
    })
    root.classList.add('reveal-ready')
    observe()
    // Blocks streamed in later (Suspense) are picked up too
    const mutations = new MutationObserver(observe)
    mutations.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [pathname])

  return null
}
