import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { Container } from '@/components/ui'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import type { Locale } from '@/i18n/config'
import { buildMetadata } from '@/lib/seo/metadata'

export async function generateMetadata({ params }: PageProps<'/[locale]/tailor-made'>): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'TailorMade' })
  return buildMetadata({ locale, path: '/tailor-made', title: t('title'), description: t('metaDescription') })
}

export default async function TailorMadePage({ params }: PageProps<'/[locale]/tailor-made'>) {
  const locale = (await params).locale as Locale
  setRequestLocale(locale)
  const [t, tc] = await Promise.all([getTranslations('TailorMade'), getTranslations('Common')])

  return (
    <Container className="max-w-3xl py-10">
      <Breadcrumbs
        locale={locale}
        className="mb-6"
        items={[
          { name: tc('home'), path: '/' },
          { name: t('title'), path: '/tailor-made' },
        ]}
      />
      <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">{t('title')}</h1>
      <p className="mt-3 text-lg text-ink-muted">{t('subtitle')}</p>
      <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-line sm:p-8">
        <EnquiryForm type="tailor-made" />
      </div>
    </Container>
  )
}
