'use client'

import { useEffect, useRef } from 'react'

import { track, type AnalyticsEventMap, type AnalyticsEventName } from '@/lib/analytics/events'

/** Fires an analytics event once when a (server-rendered) page mounts, e.g. view_item. */
export function TrackEvent<E extends AnalyticsEventName>({ event, params }: { event: E; params: AnalyticsEventMap[E] }) {
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    sent.current = true
    track(event, params)
  }, [event, params])
  return null
}
