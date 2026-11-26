import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/ui'
import { Link } from '@/i18n/navigation'

export default async function NotFound() {
  const t = await getTranslations('NotFound')
  return (
    <Container className="flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-semibold text-primary-700">404</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-ink">{t('title')}</h1>
      <p className="mt-3 text-ink-muted">{t('body')}</p>
      <Link href="/" className="btn-primary mt-8">
        {t('back')}
      </Link>
    </Container>
  )
}
