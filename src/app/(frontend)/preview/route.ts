import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

import { defaultLocale, isLocale } from '@/i18n/config'
import { getPayloadClient } from '@/lib/payload'
import { localizedPath } from '@/lib/seo/metadata'

/**
 * Entry point for the admin "Live preview" / "Preview" button.
 * Only logged-in admin users can enable draft mode (checked via the Payload session cookie).
 */
export async function GET(request: NextRequest) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return new Response('You must be logged into the admin to preview drafts.', { status: 403 })

  const params = request.nextUrl.searchParams
  const path = params.get('path') ?? '/'
  const locale = params.get('locale')
  // Only allow internal paths (no open redirects)
  if (!path.startsWith('/') || path.startsWith('//')) return new Response('Invalid path', { status: 400 })

  ;(await draftMode()).enable()
  redirect(localizedPath(path, isLocale(locale) ? locale : defaultLocale))
}
