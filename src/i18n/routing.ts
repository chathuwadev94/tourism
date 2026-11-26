import { defineRouting } from 'next-intl/routing'

import { defaultLocale, locales } from './config'

export const routing = defineRouting({
  locales,
  defaultLocale,
  // English lives at "/", other languages at "/fr", "/de", "/hi"
  localePrefix: 'as-needed',
})
