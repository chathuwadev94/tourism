'use client'

import { useEffect } from 'react'

/** Sets data-scrolled on the header so CSS can switch it from transparent to frosted. */
export function HeaderScrollState({ targetId }: { targetId: string }) {
  useEffect(() => {
    const header = document.getElementById(targetId)
    if (!header) return
    let ticking = false
    const update = () => {
      header.dataset.scrolled = window.scrollY > 24 ? 'true' : 'false'
      ticking = false
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [targetId])
  return null
}
