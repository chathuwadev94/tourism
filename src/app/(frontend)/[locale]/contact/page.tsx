import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { EnquiryForm } from '@/components/forms/EnquiryForm'
import { Container } from '@/components/ui'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { WhatsAppLink } from '@/components/ui/WhatsAppLink'
import type { Locale } from '@/i18n/config'
import { getSiteSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'

export async function generateMetadata({ params }: PageProps<'/[locale]/contact'>): Promise<Metadata> {
  const locale = (await params).locale as Locale
  const t = await getTranslations({ locale, namespace: 'Contact' })
  return buildMetadata({ locale, path: '/contact', title: t('title'), description: t('metaDescription') })
}

export default async function ContactPage({ params }: PageProps<'/[locale]/contact'>) {
  const locale = (await params).locale as Locale
  setRequestLocale(locale)
  const [t, tc, settings] = await Promise.all([getTranslations('Contact'), getTranslations('Common'), getSiteSettings(locale)])

  return (
    <Container className="py-10">
      <Breadcrumbs
        locale={locale}
        className="mb-6"
        items={[
          { name: tc('home'), path: '/' },
          { name: t('title'), path: '/contact' },
        ]}
      />
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">{t('title')}</h1>
          <p className="mt-3 text-lg text-ink-muted">{t('subtitle')}</p>
          <dl className="mt-8 space-y-5">
            {settings?.whatsapp && (
              <div>
                <dt className="text-sm text-ink-muted">{t('whatsapp')}</dt>
                <dd>
                  <WhatsAppLink number={settings.whatsapp} location="contact_page" className="font-medium text-primary-700 hover:underline">
                    +{settings.whatsapp}
                  </WhatsAppLink>
                </dd>
              </div>
            )}
            {settings?.email && (
              <div>
                <dt className="text-sm text-ink-muted">{t('email')}</dt>
                <dd>
                  <a href={`mailto:${settings.email}`} className="font-medium text-primary-700 hover:underline" data-track="contact_click" data-track-method="email" data-track-location="contact_page">
                    {settings.email}
                  </a>
                </dd>
              </div>
            )}
            {settings?.phone && (
              <div>
                <dt className="text-sm text-ink-muted">{t('phone')}</dt>
                <dd>
                  <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="font-medium text-primary-700 hover:underline" data-track="contact_click" data-track-method="phone" data-track-location="contact_page">
                    {settings.phone}
                  </a>
                </dd>
              </div>
            )}
            {settings?.address && (
              <div>
                <dt className="text-sm text-ink-muted">{t('address')}</dt>
                <dd className="whitespace-pre-line text-ink">{settings.address}</dd>
              </div>
            )}
          </dl>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-line sm:p-8">
          <EnquiryForm type="contact" />
        </div>
      </div>
    </Container>
  )
}
