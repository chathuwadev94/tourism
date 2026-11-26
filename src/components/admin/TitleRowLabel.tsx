'use client'

import { useRowLabel } from '@payloadcms/ui'

/** Collapsed array rows show their title ("Slide 2 · Ride the most scenic train…") instead of "Slide 02". */
export const TitleRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ title?: string }>()
  const n = (rowNumber ?? 0) + 1
  return <span>{data?.title ? `${n} · ${data.title}` : `Item ${n}`}</span>
}
