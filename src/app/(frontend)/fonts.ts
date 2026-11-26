import {
  Allura,
  Dancing_Script,
  DM_Sans,
  Great_Vibes,
  Inter,
  Lora,
  Noto_Sans_Devanagari,
  Outfit,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Poppins,
} from 'next/font/google'

import type { FontKey, ScriptFontKey } from '@/lib/theme'

/**
 * Every font the CMS can choose from, self-hosted by next/font.
 * `preload: false` + CSS variables: a font file is only downloaded when the chosen font's
 * variable is applied to <html> AND text actually uses it, so unused options cost nothing.
 */
// next/font needs literal options (it is evaluated at build time), hence the repetition
const dmSans = DM_Sans({ subsets: ['latin', 'latin-ext'], display: 'swap', preload: false, variable: '--font-dmSans' })
const poppins = Poppins({ subsets: ['latin', 'latin-ext'], display: 'swap', preload: false, weight: ['400', '500', '600', '700'], variable: '--font-poppins' })
const outfit = Outfit({ subsets: ['latin', 'latin-ext'], display: 'swap', preload: false, variable: '--font-outfit' })
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin', 'latin-ext'], display: 'swap', preload: false, variable: '--font-jakarta' })
const inter = Inter({ subsets: ['latin', 'latin-ext'], display: 'swap', preload: false, variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin', 'latin-ext'], display: 'swap', preload: false, variable: '--font-playfair' })
const lora = Lora({ subsets: ['latin', 'latin-ext'], display: 'swap', preload: false, variable: '--font-lora' })

const allura = Allura({ subsets: ['latin'], display: 'swap', preload: false, weight: '400', variable: '--font-allura' })
const greatVibes = Great_Vibes({ subsets: ['latin'], display: 'swap', preload: false, weight: '400', variable: '--font-greatVibes' })
const dancing = Dancing_Script({ subsets: ['latin'], display: 'swap', preload: false, variable: '--font-dancing' })

/** Devanagari glyphs for Hindi pages (fallback inside every font stack). */
export const devanagari = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-devanagari', display: 'swap', preload: false })

const fonts: Record<FontKey, { variable: string }> = { dmSans, poppins, outfit, jakarta, inter, playfair, lora }
const scripts: Record<Exclude<ScriptFontKey, 'none'>, { variable: string }> = { allura, greatVibes, dancing }

/** class names (CSS variable definitions) for the selected fonts + the CSS var names to use. */
export function fontSetup(heading: FontKey, body: FontKey, script: ScriptFontKey) {
  const h = fonts[heading] ?? dmSans
  const b = fonts[body] ?? dmSans
  const s = script !== 'none' ? scripts[script] : undefined
  return {
    className: [h.variable, b.variable, s?.variable].filter(Boolean).join(' '),
    headingVar: `var(--font-${heading in fonts ? heading : 'dmSans'})`,
    bodyVar: `var(--font-${body in fonts ? body : 'dmSans'})`,
    scriptVar: s ? `var(--font-${script})` : `var(--font-${heading in fonts ? heading : 'dmSans'})`,
  }
}
