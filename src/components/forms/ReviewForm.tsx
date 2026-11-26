'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useActionState, useEffect, useState } from 'react'

import { submitReview } from '@/lib/actions/review'
import { initialFormState } from '@/lib/actions/shared'
import { track } from '@/lib/analytics/events'
import { cn } from '@/lib/utils'

import { Field, FormStatus, SpamGuard } from './fields'

export function ReviewForm({ tourId }: { tourId: number }) {
  const t = useTranslations('Review')
  const tf = useTranslations('Forms')
  const locale = useLocale()
  const [state, action, pending] = useActionState(submitReview, initialFormState)
  const [rating, setRating] = useState(5)
  const err = (name: string) => Boolean(state.fieldErrors?.[name])

  useEffect(() => {
    if (state.status === 'success') track('submit_review', { tour_id: String(tourId), rating })
  }, [state.status, tourId, rating])

  if (state.status === 'success') {
    return <FormStatus tone="success" title={t('successTitle')} body={t('successBody')} />
  }

  return (
    <form action={action} className="relative grid gap-4">
      <SpamGuard />
      <input type="hidden" name="tourId" value={tourId} />
      <input type="hidden" name="locale" value={locale} />

      <fieldset>
        <legend className="mb-1 text-sm font-medium text-ink-soft">{t('rating')}</legend>
        <div className="flex gap-1" role="radiogroup">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer" title={t('star', { n })}>
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <svg viewBox="0 0 20 20" aria-hidden className={cn('size-8 transition', n <= rating ? 'fill-sand-400' : 'fill-stone-200')}>
                <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
              </svg>
              <span className="sr-only">{t('star', { n })}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field label={t('reviewTitle')} name="title" required maxLength={120} error={err('title')} />
      <Field label={t('body')} name="body" required>
        <textarea id="f-body" name="body" rows={5} required minLength={20} maxLength={4000} className="input" aria-invalid={err('body') || undefined} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={tf('name')} name="name" required autoComplete="name" error={err('name')} />
        <Field label={tf('email')} name="email" type="email" required autoComplete="email" error={err('email')} />
        <Field label={tf('country')} name="country" autoComplete="country-name" optionalLabel={tf('optional')} />
        <Field label={t('travelDate')} name="travelDate" type="month" optionalLabel={tf('optional')} />
      </div>

      {state.status === 'invalid' && <FormStatus tone="error" body={tf('invalid')} />}
      {state.status === 'error' && <FormStatus tone="error" body={tf('error')} />}

      <button type="submit" className="btn-primary justify-self-start" disabled={pending}>
        {pending ? tf('submitting') : t('submit')}
      </button>
      <p className="text-xs text-ink-muted">{t('subtitle')}</p>
    </form>
  )
}
