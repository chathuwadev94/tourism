import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

/** Locale detection + routing (Next.js 16 "proxy", formerly middleware). */
export default createMiddleware(routing)

export const config = {
  // Skip Payload admin/API, draft preview routes, Next/Vercel internals and any file with an extension
  matcher: ['/((?!api|admin|preview|_next|_vercel|.*\\..*).*)'],
}
