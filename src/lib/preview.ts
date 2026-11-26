import type { PayloadRequest } from 'payload'

/** URL paths owned by code routes: a CMS page can't use them as its slug. */
export const RESERVED_SLUGS = ['tours', 'destinations', 'tailor-made', 'contact', 'admin', 'api', 'preview', 'sitemap.xml', 'robots.txt']

/** The page with this slug is rendered at "/" (the home page). */
export const HOME_SLUG = 'home'

export const pagePath = (slug: string | null | undefined) => (!slug || slug === HOME_SLUG ? '/' : `/${slug}`)

/** Origin of the current request (works on localhost, Vercel previews and the custom domain). */
const originFromRequest = (req: PayloadRequest) => {
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? 'localhost:3000'
  const proto = req.headers.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

/**
 * URL loaded in the admin's live-preview pane and by the "Preview" button.
 * /preview checks that the visitor is logged into the admin, enables Next.js draft mode
 * and redirects to the page in the chosen language, so unpublished changes are visible.
 */
export function previewUrl({ slug, locale, req }: { slug?: string | null; locale?: string; req: PayloadRequest }) {
  const params = new URLSearchParams({ path: pagePath(slug), locale: locale ?? 'en' })
  return `${originFromRequest(req)}/preview?${params}`
}
