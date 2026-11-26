import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'
import { revalidateTag } from 'next/cache'

/**
 * Cache tags used by the frontend data layer (src/lib/data).
 * Publishing in the admin invalidates the matching tag so static pages refresh within seconds.
 */
export const CacheTags = {
  tours: 'tours',
  destinations: 'destinations',
  tripTypes: 'trip-types',
  reviews: 'reviews',
  pages: 'pages',
  settings: 'settings',
  offers: 'offers',
} as const

export type CacheTag = (typeof CacheTags)[keyof typeof CacheTags]

/**
 * Marks cache tags stale. Inside a Route Handler / Server Action, Next.js *queues* the tags and
 * applies them when the request finishes, i.e. after Payload has committed the DB transaction.
 * (Don't wrap this in `after()`: tags queued after the response are silently dropped.)
 */
export const revalidate = (...tags: CacheTag[]) => {
  for (const tag of tags) {
    try {
      // expire: 0 → no stale content: the next visitor gets fresh data
      revalidateTag(tag, { expire: 0 })
    } catch (err) {
      // Expected outside a Next.js request (seed script / CLI): nothing is cached there anyway.
      if (process.env.NEXT_RUNTIME) console.warn(`[revalidate] ${tag} failed:`, (err as Error).message)
    }
  }
}

export const revalidateAfterChange =
  (...tags: CacheTag[]): CollectionAfterChangeHook =>
  ({ doc, context }) => {
    if (!context.disableRevalidate) revalidate(...tags)
    return doc
  }

export const revalidateAfterDelete =
  (...tags: CacheTag[]): CollectionAfterDeleteHook =>
  ({ doc, context }) => {
    if (!context.disableRevalidate) revalidate(...tags)
    return doc
  }

export const revalidateGlobal =
  (...tags: CacheTag[]): GlobalAfterChangeHook =>
  ({ doc, context }) => {
    if (!context.disableRevalidate) revalidate(...tags)
    return doc
  }
