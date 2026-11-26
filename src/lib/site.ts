/**
 * Public site URL used for canonical URLs, sitemap, Open Graph and JSON-LD.
 * - Set NEXT_PUBLIC_SITE_URL once a custom domain is bought (e.g. https://www.example.com)
 * - Until then Vercel's production URL is used automatically.
 */
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || fromVercel || 'http://localhost:3000').replace(/\/$/, '')

/** Only the production deployment may be indexed; previews and local dev are noindex. */
export const IS_PRODUCTION_SITE =
  process.env.VERCEL_ENV === 'production' || process.env.NEXT_PUBLIC_FORCE_INDEXING === 'true'

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Lanka Tours'
