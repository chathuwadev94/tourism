import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { Metadata, Viewport } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { AnalyticsListener } from '@/components/analytics/AnalyticsListener'
import { ConsentBanner } from '@/components/analytics/ConsentBanner'
import { TagManager } from '@/components/analytics/TagManager'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { LivePreviewListener } from '@/components/preview/LivePreviewListener'
import { PreviewBar } from '@/components/preview/PreviewBar'
import { RevealOnScroll } from '@/components/ui/RevealOnScroll'
import { JsonLd } from '@/components/seo/JsonLd'
import { WhatsAppIcon, WhatsAppLink } from '@/components/ui/WhatsAppLink'
import type { Locale } from '@/i18n/config'
import { routing } from '@/i18n/routing'
import { getSiteSettings } from '@/lib/data'
import { languageAlternates, localizedUrl, ogImageFromMedia } from '@/lib/seo/metadata'
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo/jsonld'
import { IS_PRODUCTION_SITE, SITE_NAME, SITE_URL } from '@/lib/site'
import { defaultTheme, isHexColor, radiusValues, type FontKey, type RadiusKey, type ScriptFontKey } from '@/lib/theme'
import { populated } from '@/lib/utils'
import type { Media, SiteSetting } from '@/payload-types'

import { devanagari, fontSetup } from '../fonts'
import '../styles.css'

/** CMS Design settings → CSS variables + font classes on <html>. */
function themeFromSettings(settings: SiteSetting | null) {
  const theme = settings?.theme
  const pick = (key: 'primary' | 'sea' | 'sand' | 'deep' | 'surface' | 'ink') =>
    isHexColor(theme?.[key]) ? theme![key]! : defaultTheme[key]
  const fonts = fontSetup(
    (theme?.headingFont ?? defaultTheme.headingFont) as FontKey,
    (theme?.bodyFont ?? defaultTheme.bodyFont) as FontKey,
    (theme?.scriptFont ?? defaultTheme.scriptFont) as ScriptFontKey,
  )
  const radius = radiusValues[(theme?.radius ?? defaultTheme.radius) as RadiusKey] ?? radiusValues.rounded
  return {
    className: fonts.className,
    deep: pick('deep'),
    animations: theme?.animations ?? defaultTheme.animations,
    style: {
      '--brand-primary': pick('primary'),
      '--brand-sea': pick('sea'),
      '--brand-sand': pick('sand'),
      '--brand-deep': pick('deep'),
      '--brand-surface': pick('surface'),
      '--brand-ink': pick('ink'),
      '--font-heading-family': fonts.headingVar,
      '--font-body-family': fonts.bodyVar,
      '--font-script-family': fonts.scriptVar,
      '--theme-radius-card': radius.card,
      '--theme-radius-btn': radius.button,
    } as React.CSSProperties,
  }
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export const viewport: Viewport = {
  themeColor: defaultTheme.deep,
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'Meta' })
  const settings = await getSiteSettings(locale)
  const name = settings?.siteName || SITE_NAME
  const shareImage = ogImageFromMedia(populated<Media>(settings?.defaultShareImage as Media | number))

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${t('homeTitle')} | ${name}`, template: `%s | ${name}` },
    description: t('siteDescription'),
    applicationName: name,
    alternates: { canonical: localizedUrl('/', locale), languages: languageAlternates('/') },
    openGraph: { siteName: name, type: 'website', images: shareImage ? [shareImage] : undefined },
    twitter: { card: 'summary_large_image' },
    // Preview deployments & local dev must never be indexed
    robots: IS_PRODUCTION_SITE ? { index: true, follow: true } : { index: false, follow: false },
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
    formatDetection: { telephone: false },
  }
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  // Enables static rendering for next-intl
  setRequestLocale(locale)

  const [settings, messages, t, draft] = await Promise.all([
    getSiteSettings(locale as Locale),
    getMessages(),
    getTranslations('Nav'),
    draftMode(),
  ])

  const theme = themeFromSettings(settings)

  // Only ship the translations that client components actually use
  const clientMessages = {
    Forms: messages.Forms,
    Interests: messages.Interests,
    Review: messages.Review,
    Consent: messages.Consent,
    Hero: messages.Hero,
  }

  return (
    <html
      lang={locale}
      className={`${theme.className} ${locale === 'hi' ? devanagari.variable : ''}`}
      style={theme.style}
      data-animations={theme.animations ? 'on' : 'off'}
    >
      <head>
        <TagManager />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider messages={clientMessages}>
          {draft.isEnabled && (
            <>
              <PreviewBar />
              <LivePreviewListener />
            </>
          )}
          <Header siteName={settings?.siteName} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer settings={settings} />

          <WhatsAppLink
            number={settings?.whatsapp}
            location="floating"
            label="WhatsApp"
            className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
          >
            <WhatsAppIcon className="size-7" />
          </WhatsAppLink>

          <ConsentBanner />
          <AnalyticsListener />
          <RevealOnScroll />
        </NextIntlClientProvider>

        <JsonLd data={[organizationJsonLd(settings), websiteJsonLd(locale as Locale)]} />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
