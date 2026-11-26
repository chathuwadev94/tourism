import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { CmsImage } from '@/components/media/CmsImage'
import { Container, SectionHeading } from '@/components/ui'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import type { Locale } from '@/i18n/config'
import { Link } from '@/i18n/navigation'
import { listDestinations } from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'
import { populated } from '@/lib/utils'
import type { Media } from '@/payload-types'

export async function generateMetadata({ params }: PageProps<'/[locale]/destinations'>): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'Destinations' })
  return buildMetadata({ locale, path: '/destinations', title: t('title'), description: t('metaDescription') })
}

export default async function DestinationsPage({ params }: PageProps<'/[locale]/destinations'>) {
  const locale = (await params).locale as Locale
  setRequestLocale(locale)
  const [destinations, t, tc] = await Promise.all([
    listDestinations(locale),
    getTranslations('Destinations'),
    getTranslations('Common'),
  ])

  return (
    <Container className="py-10">
      <Breadcrumbs
        locale={locale}
        className="mb-6"
        items={[
          { name: tc('home'), path: '/' },
          { name: t('title'), path: '/destinations' },
        ]}
      />
      <SectionHeading as="h1" title={t('title')} subtitle={t('subtitle')} />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((d, i) => (
          <li key={d.id} className="group relative overflow-hidden rounded-2xl bg-white ring-1 ring-line">
            <CmsImage
              media={populated<Media>(d.coverImage as Media | number)}
              className="aspect-[3/2]"
              imgClassName="transition duration-500 group-hover:scale-105"
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              preload={i === 0}
              quality={60}
            />
            <div className="p-5">
              <h2 className="font-display text-xl font-semibold text-ink">
                <Link href={`/destinations/${d.slug}`} className="after:absolute after:inset-0">
                  {d.name}
                </Link>
              </h2>
              {d.summary && <p className="mt-2 line-clamp-2 text-sm text-ink-muted">{d.summary}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Container>
  )
}
