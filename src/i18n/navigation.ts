import { createNavigation } from 'next-intl/navigation'

import { routing } from './routing'

/** Locale-aware wrappers around Next.js navigation APIs. Always use these in the frontend. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
