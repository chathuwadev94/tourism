import type { routing } from './routing'
import type messages from '../messages/en.json'

// Type-safe translation keys: t('Tours.from') is checked at compile time against en.json
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number]
    Messages: typeof messages
  }
}
