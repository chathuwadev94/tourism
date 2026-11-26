'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useActionState, useEffect, useRef } from 'react'

import { submitEnquiry } from '@/lib/actions/enquiry'
import { initialFormState } from '@/lib/actions/shared'
import { track } from '@/lib/analytics/events'

import { Field, FormStatus, SpamGuard } from './fields'

const INTERESTS = ['culture', 'wildlife', 'beaches', 'hiking', 'tea', 'ayurveda', 'food', 'honeymoon'] as const

type Props = {
  type: 'tour' | 'tailor-made' | 'contact'
  tour?: { id: number; title: string; price: number }
  /** compact = sidebar booking box on tour pages */
  variant?: 'full' | 'compact'
}

export function EnquiryForm({ type, tour, variant = 'full' }: Props) {
  const t = useTranslations('Forms')
  const ti = useTranslations('Interests')
  const locale = useLocale()
  const [state, action, pending] = useActionState(submitEnquiry, initialFormState)
  const started = useRef(false)
  const err = (name: string) => Boolean(state.fieldErrors?.[name])

  useEffect(() => {
    if (state.status !== 'success') return
    track('generate_lead', {
      lead_type: type,
      currency: 'USD',
      value: tour?.price,
      tour_id: tour ? String(tour.id) : undefined,
      tour_name: tour?.title,
    })
  }, [state.status, type, tour])

  const onFirstInteraction = () => {
    if (started.current || !tour) return
    started.current = true
    track('begin_checkout', {
      currency: 'USD',
      value: tour.price,
      items: [{ item_id: String(tour.id), item_name: tour.title, price: tour.price, quantity: 1 }],
    })
  }

  if (state.status === 'success') {
    return <FormStatus tone="success" title={t('successTitle')} body={t('successBody')} />
  }

  const compact = variant === 'compact'

  return (
    <form action={action} onFocus={onFirstInteraction} className="relative grid gap-4" noValidate={false}>
      <SpamGuard />
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="locale" value={locale} />
      {tour && <input type="hidden" name="tourId" value={tour.id} />}

      <div className={compact ? 'grid gap-4' : 'grid gap-4 sm:grid-cols-2'}>
        <Field label={t('name')} name="name" required autoComplete="name" error={err('name')} />
        <Field label={t('email')} name="email" type="email" required autoComplete="email" error={err('email')} />
        <Field label={t('phone')} name="phone" type="tel" autoComplete="tel" optionalLabel={t('optional')} />
        {!compact && <Field label={t('country')} name="country" autoComplete="country-name" optionalLabel={t('optional')} />}
      </div>

      {type !== 'contact' && (
        <>
          <div className={compact ? 'grid grid-cols-2 gap-4' : 'grid gap-4 sm:grid-cols-4'}>
            <Field label={t('travelDate')} name="travelDate" type="date" className={compact ? 'col-span-2' : 'sm:col-span-2'} error={err('travelDate')} />
            <Field label={t('adults')} name="adults" type="number" min={1} max={50} defaultValue={2} />
            <Field label={t('children')} name="children" type="number" min={0} max={50} defaultValue={0} />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" name="flexibleDates" /> {t('flexibleDates')}
          </label>
          <Field label={t('hotelCategory')} name="hotelCategory">
            <select id="f-hotelCategory" name="hotelCategory" className="input" defaultValue="4-star">
              <option value="3-star">{t('hotel3')}</option>
              <option value="4-star">{t('hotel4')}</option>
              <option value="5-star">{t('hotel5')}</option>
            </select>
          </Field>
        </>
      )}

      {type === 'tailor-made' && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink-soft">{t('interests')}</legend>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((key) => (
              <label key={key} className="chip-checkbox">
                <input type="checkbox" name="interests" value={key} className="peer sr-only" />
                <span>{ti(key)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <Field label={t('message')} name="message" optionalLabel={type === 'contact' ? undefined : t('optional')} required={type === 'contact'}>
        <textarea
          id="f-message"
          name="message"
          rows={compact ? 3 : 5}
          required={type === 'contact'}
          placeholder={t('messagePlaceholder')}
          className="input"
          aria-invalid={err('message') || undefined}
        />
      </Field>

      {state.status === 'invalid' && <FormStatus tone="error" body={t('invalid')} />}
      {state.status === 'error' && <FormStatus tone="error" body={t('error')} />}

      <button type="submit" className="btn-primary w-full justify-center py-3" disabled={pending}>
        {pending ? t('submitting') : t('submit')}
      </button>
      <p className="text-center text-xs text-ink-muted">{t('privacyNote')}</p>
    </form>
  )
}
