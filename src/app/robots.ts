import type { MetadataRoute } from 'next'

import { IS_PRODUCTION_SITE, SITE_URL } from '@/lib/site'

/** /robots.txt: production is crawlable; preview deployments are blocked entirely. */
export default function robots(): MetadataRoute.Robots {
  if (!IS_PRODUCTION_SITE) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
