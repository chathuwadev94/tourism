import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { Container } from '@/components/ui'
import type { Locale } from '@/i18n/config'
import { routing } from '@/i18n/routing'
import { getPageBySlug, getPageSlugs } from '@/lib/data'
import { HOME_SLUG } from '@/lib/preview'
import { buildMetadata } from '@/lib/seo/metadata'
import { populated } from '@/lib/utils'
import type { Media } from '@/payload-types'

/** CMS pages built from blocks: /about-us, /privacy-policy, /terms … */
type Params = { locale: Locale; slug: string }

export async function generateStaticParams() {
  const slugs = await getPageSlugs()
  return routing.locales.flatMap((locale) => slugs.map(({ slug }) => ({ locale, slug })))
}

export async function generateMetadata({ params }: PageProps<'/[locale]/[slug]'>): Promise<Metadata> {
  const { locale, slug } = (await params) as Params
  if (slug === HOME_SLUG) return {}
  const page = await getPageBySlug(slug, locale)
  if (!page) return {}
  return buildMetadata({
    locale,
    path: `/${slug}`,
    title: page.meta?.title || page.title,
    description: page.meta?.description,
    image: populated<Media>(page.meta?.image as Media | number),
  })
}

export default async function ContentPage({ params }: PageProps<'/[locale]/[slug]'>) {
  const { locale, slug } = (await params) as Params
  setRequestLocale(locale)
  // The home page is only reachable at "/" (no duplicate content at "/home")
  if (slug === HOME_SLUG) notFound()

  const { isEnabled: draft } = await draftMode()
  const page = await getPageBySlug(slug, locale, { draft })
  if (!page) notFound()

  const blocks = (page.layout ?? []).filter((b) => !b.hidden)
  const startsWithHero = blocks[0]?.blockType === 'heroSlider'

  return (
    <article>
      {/* A page that starts with a hero slider gets its h1 from the slider; otherwise show the title */}
      {!startsWithHero && (
        <Container className="pb-2 pt-12">
          <h1 className="font-display text-4xl font-semibold text-ink sm:text-5xl">{page.title}</h1>
        </Container>
      )}
      <RenderBlocks blocks={blocks} locale={locale} />
    </article>
  )
}
