/**
 * Website design tokens editable in Admin → Site settings → Design.
 * Shared by the CMS field definitions and the frontend (no framework imports here).
 */

/** Default palette: tea-country green, lagoon/sea teal, beach sand, deep ocean. */
export const defaultTheme = {
  primary: '#0f8a5f', // jungle / tea green – buttons, links, highlights
  sea: '#0794a8', // lagoon teal – accents, eyebrows, icons
  sand: '#f2c879', // beach sand – badges, stars, warm accents
  deep: '#062f3a', // deep ocean – dark sections, footer
  surface: '#f4faf8', // page background (sea-mist white)
  ink: '#0f2e2b', // headings & text
  headingFont: 'dmSans',
  bodyFont: 'dmSans',
  scriptFont: 'allura',
  radius: 'rounded',
  animations: true,
} as const

/** Curated Google fonts (self-hosted by next/font; only the selected ones are downloaded). */
export const fontOptions = [
  { label: 'DM Sans (modern, friendly)', value: 'dmSans' },
  { label: 'Poppins (geometric, bold)', value: 'poppins' },
  { label: 'Outfit (clean, travel)', value: 'outfit' },
  { label: 'Plus Jakarta Sans (elegant sans)', value: 'jakarta' },
  { label: 'Inter (neutral)', value: 'inter' },
  { label: 'Playfair Display (classic serif)', value: 'playfair' },
  { label: 'Lora (soft serif)', value: 'lora' },
] as const

export const scriptFontOptions = [
  { label: 'Allura (elegant script)', value: 'allura' },
  { label: 'Great Vibes (flowing script)', value: 'greatVibes' },
  { label: 'Dancing Script (casual)', value: 'dancing' },
  { label: 'None (use heading font)', value: 'none' },
] as const

export const radiusOptions = [
  { label: 'Subtle (8px)', value: 'subtle' },
  { label: 'Rounded (16px)', value: 'rounded' },
  { label: 'Extra rounded (28px)', value: 'extra' },
] as const

export type FontKey = (typeof fontOptions)[number]['value']
export type ScriptFontKey = (typeof scriptFontOptions)[number]['value']
export type RadiusKey = (typeof radiusOptions)[number]['value']

export const radiusValues: Record<RadiusKey, { card: string; button: string }> = {
  subtle: { card: '0.5rem', button: '0.5rem' },
  rounded: { card: '1.25rem', button: '9999px' },
  extra: { card: '1.75rem', button: '9999px' },
}

export const isHexColor = (value: unknown): value is string =>
  typeof value === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
