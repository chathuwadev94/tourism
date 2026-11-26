'use client'

import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** Small banner shown in draft mode, hidden when the page is inside the admin's preview iframe. */
export function PreviewBar() {
  const pathname = usePathname()
  const inIframe = useSyncExternalStore(subscribe, () => window.self !== window.top, () => true)
  if (inIframe) return null
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-3 bg-[#6644FF] px-4 py-1.5 text-xs font-medium text-white">
      Preview mode: you are seeing unpublished drafts.
      <a href={`/preview/exit?path=${encodeURIComponent(pathname)}`} className="rounded-full bg-white/20 px-3 py-0.5 hover:bg-white/30">
        Exit preview
      </a>
    </div>
  )
}
