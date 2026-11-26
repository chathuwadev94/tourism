/**
 * Single source of truth for supported languages.
 * Imported by both Payload (CMS localization) and next-intl (routing),
 * so it must stay free of framework imports.
 */
export const locales = ['en', 'fr', 'de', 'hi'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

export const localeLabels: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  hi: 'हिन्दी',
}

/** Open Graph locale codes */
export const ogLocales: Record<Locale, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  de: 'de_DE',
  hi: 'hi_IN',
}

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)
