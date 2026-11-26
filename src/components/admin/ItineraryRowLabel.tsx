'use client'

import { useRowLabel } from '@payloadcms/ui'

/** Shows "Day 3 · Kandy to Nuwara Eliya" on collapsed itinerary rows in the admin. */
export const ItineraryRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ title?: string }>()
  const day = (rowNumber ?? 0) + 1
  return <span>{data?.title ? `Day ${day} · ${data.title}` : `Day ${day}`}</span>
}
