import 'server-only'

import { unstable_cache } from 'next/cache'
import type { Where } from 'payload'

import { CacheTags } from '@/hooks/revalidate'
import type { Locale } from '@/i18n/config'
import { getPayloadClient } from '@/lib/payload'
import { HOME_SLUG } from '@/lib/preview'

/**
 * Cached data access for the public website.
 *
 * - Every function is wrapped in `unstable_cache` with a collection tag. Publishing in the
 *   admin calls `revalidateTag(...)` (see src/hooks/revalidate.ts), so pages stay static/fast
 *   but update within seconds of an edit.
 * - `select`/`populate` limit each query to the fields the view actually renders, keeping
 *   the RSC payload (and therefore page weight) small.
 * - Only published documents are returned.
 */

const published: Where = { _status: { equals: 'published' } }

/** Fields needed to render a media item with next/image. */
const mediaFields = {
  // `url` is virtual: computed from filename/prefix, which must be selected too
  url: true,
  filename: true,
  prefix: true,
  alt: true,
  width: true,
  height: true,
  mimeType: true,
  blurDataURL: true,
  credit: true,
  focalX: true,
  focalY: true,
  sizes: { og: { url: true, filename: true } },
} as const

const tourCardSelect = {
  title: true,
  slug: true,
  summary: true,
  heroImage: true,
  durationDays: true,
  durationNights: true,
  startingPrice: true,
  ratingAverage: true,
  ratingCount: true,
  tripTypes: true,
  featured: true,
  _status: true,
} as const

const cardPopulate = {
  media: mediaFields,
  'trip-types': { name: true, slug: true },
} as const

const DAY = 60 * 60 * 24

/**
 * unstable_cache entries survive deployments and their key does NOT include the function body.
 * Versioning the key per commit guarantees a deploy that changes a query never serves data
 * shaped by the previous code. Bump DATA_CACHE_VERSION for local builds if needed.
 */
const DATA_CACHE_VERSION = '1'
const CACHE_PREFIX = `${DATA_CACHE_VERSION}:${process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local'}`
const key = (name: string) => [CACHE_PREFIX, name]

/* ---------------------------------- Tours --------------------------------- */

export type TourSort = 'recommended' | 'price-asc' | 'price-desc' | 'duration' | 'rating'
export type DurationFilter = 'short' | 'medium' | 'long'

export type TourFilters = {
  locale: Locale
  type?: string
  destination?: string
  duration?: DurationFilter
  sort?: TourSort
  featured?: boolean
  limit?: number
  excludeId?: number
}

const sortMap: Record<TourSort, string[]> = {
  recommended: ['-featured', '-ratingAverage', 'durationDays'],
  'price-asc': ['startingPrice'],
  'price-desc': ['-startingPrice'],
  duration: ['durationDays'],
  rating: ['-ratingAverage', '-ratingCount'],
}

const durationWhere: Record<DurationFilter, Where> = {
  short: { durationDays: { less_than_equal: 5 } },
  medium: { and: [{ durationDays: { greater_than: 5 } }, { durationDays: { less_than_equal: 10 } }] },
  long: { durationDays: { greater_than: 10 } },
}

export const listTours = unstable_cache(
  async ({ locale, type, destination, duration, sort = 'recommended', featured, limit = 60, excludeId }: TourFilters) => {
    const payload = await getPayloadClient()
    const and: Where[] = [published]
    if (type) and.push({ 'tripTypes.slug': { equals: type } })
    if (destination) and.push({ 'destinations.slug': { equals: destination } })
    if (duration && durationWhere[duration]) and.push(durationWhere[duration])
    if (featured) and.push({ featured: { equals: true } })
    if (excludeId) and.push({ id: { not_equals: excludeId } })

    const result = await payload.find({
      collection: 'tours',
      locale,
      where: { and },
      sort: sortMap[sort] ?? sortMap.recommended,
      limit,
      depth: 1,
      select: tourCardSelect,
      populate: cardPopulate,
    })
    return result.docs
  },
  key('tours:list'),
  { tags: [CacheTags.tours, CacheTags.tripTypes], revalidate: DAY },
)

export type TourCardData = Awaited<ReturnType<typeof listTours>>[number]

export const getTourBySlug = unstable_cache(
  async (slug: string, locale: Locale) => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'tours',
      locale,
      where: { and: [published, { slug: { equals: slug } }] },
      limit: 1,
      depth: 2,
      populate: {
        media: mediaFields,
        'trip-types': { name: true, slug: true },
        destinations: { name: true, slug: true, location: true },
        tours: tourCardSelect,
      },
    })
    return docs[0] ?? null
  },
  key('tours:by-slug'),
  { tags: [CacheTags.tours, CacheTags.destinations, CacheTags.tripTypes], revalidate: DAY },
)

/** Lightweight list for generateStaticParams + sitemap. */
export const getTourSlugs = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'tours',
      where: published,
      select: { slug: true, updatedAt: true },
      pagination: false,
      depth: 0,
    })
    return docs.filter((d) => d.slug).map((d) => ({ slug: d.slug as string, updatedAt: d.updatedAt }))
  },
  key('tours:slugs'),
  { tags: [CacheTags.tours], revalidate: DAY },
)

/* --------------------------------- Reviews -------------------------------- */

const publicReviewSelect = {
  title: true,
  body: true,
  rating: true,
  name: true,
  country: true,
  travelDate: true,
  adminReply: true,
  createdAt: true,
  tour: true,
} as const

export const getTourReviews = unstable_cache(
  async (tourId: number, limit = 20) => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'reviews',
      where: { and: [{ tour: { equals: tourId } }, { status: { equals: 'approved' } }] },
      sort: '-createdAt',
      limit,
      depth: 0,
      select: publicReviewSelect, // never exposes reviewer email
    })
    return docs
  },
  key('reviews:by-tour'),
  { tags: [CacheTags.reviews], revalidate: DAY },
)

export const getLatestReviews = unstable_cache(
  async (locale: Locale, limit = 6) => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'reviews',
      locale,
      where: { and: [{ status: { equals: 'approved' } }, { rating: { greater_than_equal: 4 } }] },
      sort: '-createdAt',
      limit,
      depth: 1,
      select: publicReviewSelect,
      populate: { tours: { title: true, slug: true } },
    })
    return docs
  },
  key('reviews:latest'),
  { tags: [CacheTags.reviews, CacheTags.tours], revalidate: DAY },
)

export type PublicReview = Awaited<ReturnType<typeof getTourReviews>>[number]

/* ------------------------- Trip types / destinations ----------------------- */

export const listTripTypes = unstable_cache(
  async (locale: Locale) => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'trip-types',
      locale,
      sort: 'order',
      pagination: false,
      depth: 1,
      select: { name: true, slug: true, summary: true, image: true, updatedAt: true },
      populate: { media: mediaFields },
    })
    return docs
  },
  key('trip-types:list'),
  { tags: [CacheTags.tripTypes], revalidate: DAY },
)

export const getTripTypeBySlug = unstable_cache(
  async (slug: string, locale: Locale) => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'trip-types',
      locale,
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 1,
      populate: { media: mediaFields },
    })
    return docs[0] ?? null
  },
  key('trip-types:by-slug'),
  { tags: [CacheTags.tripTypes], revalidate: DAY },
)

export const listDestinations = unstable_cache(
  async (locale: Locale) => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'destinations',
      locale,
      sort: 'name',
      pagination: false,
      depth: 1,
      select: { name: true, slug: true, summary: true, region: true, coverImage: true, updatedAt: true },
      populate: { media: mediaFields },
    })
    return docs
  },
  key('destinations:list'),
  { tags: [CacheTags.destinations], revalidate: DAY },
)

export const getDestinationBySlug = unstable_cache(
  async (slug: string, locale: Locale) => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'destinations',
      locale,
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 1,
      populate: { media: mediaFields },
    })
    return docs[0] ?? null
  },
  key('destinations:by-slug'),
  { tags: [CacheTags.destinations], revalidate: DAY },
)

/* ------------------------------ Pages / settings --------------------------- */

export const getPageSlugs = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'pages',
      where: published,
      select: { slug: true, updatedAt: true },
      pagination: false,
      depth: 0,
    })
    return docs
      .filter((d) => d.slug && d.slug !== HOME_SLUG)
      .map((d) => ({ slug: d.slug as string, updatedAt: d.updatedAt }))
  },
  key('pages:slugs'),
  { tags: [CacheTags.pages], revalidate: DAY },
)

export const getSiteSettings = unstable_cache(
  async (locale: Locale) => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'site-settings', locale, depth: 1, populate: { media: mediaFields } })
  },
  key('settings'),
  { tags: [CacheTags.settings], revalidate: DAY },
)

/* ----------------------------------- Offers --------------------------------- */

const offerSelect = {
  title: true,
  badge: true,
  priceNote: true,
  description: true,
  image: true,
  tour: true,
  link: true,
  validUntil: true,
} as const

/** Active, non-expired offers. Re-checked hourly so offers disappear on their end date. */
export const listActiveOffers = unstable_cache(
  async (locale: Locale, limit = 3) => {
    const payload = await getPayloadClient()
    const now = new Date().toISOString()
    const { docs } = await payload.find({
      collection: 'offers',
      locale,
      where: {
        and: [
          { active: { equals: true } },
          { or: [{ validUntil: { exists: false } }, { validUntil: { greater_than_equal: now } }] },
          { or: [{ validFrom: { exists: false } }, { validFrom: { less_than_equal: now } }] },
        ],
      },
      sort: 'order',
      limit,
      depth: 2,
      select: offerSelect,
      populate: { media: mediaFields, tours: { title: true, slug: true, _status: true } },
    })
    return docs
  },
  key('offers:active'),
  { tags: [CacheTags.offers, CacheTags.tours], revalidate: 60 * 60 },
)

export type OfferData = Awaited<ReturnType<typeof listActiveOffers>>[number]

/* ------------------------------------ Pages ----------------------------------- */

const fetchPage = async (slug: string, locale: Locale, draft: boolean) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    locale,
    draft,
    // drafts: latest version (incl. unpublished); otherwise published only
    where: draft ? { slug: { equals: slug } } : { and: [published, { slug: { equals: slug } }] },
    limit: 1,
    depth: 2,
    populate: {
      media: mediaFields,
      tours: tourCardSelect,
      destinations: { name: true, slug: true, summary: true, coverImage: true },
      'trip-types': { name: true, slug: true },
      offers: { ...offerSelect, active: true, validFrom: true },
    },
  })
  return docs[0] ?? null
}

const getPublishedPage = unstable_cache((slug: string, locale: Locale) => fetchPage(slug, locale, false), key('pages:by-slug'), {
  tags: [CacheTags.pages, CacheTags.tours, CacheTags.destinations, CacheTags.tripTypes, CacheTags.offers],
  revalidate: 60 * 60,
})

/**
 * A page and every relation its blocks render. In draft mode (admin live preview) the latest
 * draft is read straight from the DB, uncached; visitors get the cached published version.
 */
export const getPageBySlug = (slug: string, locale: Locale, { draft = false }: { draft?: boolean } = {}) =>
  draft ? fetchPage(slug, locale, true) : getPublishedPage(slug, locale)

export type PageData = NonNullable<Awaited<ReturnType<typeof fetchPage>>>
