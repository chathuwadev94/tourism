import { getTranslations } from 'next-intl/server'

import { AutoSubmit } from './AutoSubmit'

type Option = { value: string; label: string }

/**
 * Filters are a plain GET <form>: works without JavaScript, URLs are shareable,
 * and the server does the filtering (no tour data shipped to the browser).
 * <AutoSubmit> adds "apply on change" when JS is available.
 */
export async function TourFilters({
  action,
  tripTypes,
  destinations,
  current,
  hideType,
}: {
  action: string
  tripTypes: Option[]
  destinations: Option[]
  current: { type?: string; destination?: string; duration?: string; sort?: string }
  hideType?: boolean
}) {
  const t = await getTranslations('Tours')

  return (
    <form action={action} method="get" id="tour-filters" className="grid gap-3 rounded-2xl bg-primary-50 p-4 sm:grid-cols-2 lg:grid-cols-5">
      {!hideType && (
        <label className="filter-label">
          {t('filterType')}
          <select name="type" defaultValue={current.type ?? ''} className="input">
            <option value="">{t('allTypes')}</option>
            {tripTypes.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="filter-label">
        {t('filterDestination')}
        <select name="destination" defaultValue={current.destination ?? ''} className="input">
          <option value="">{t('allDestinations')}</option>
          {destinations.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label className="filter-label">
        {t('filterDuration')}
        <select name="duration" defaultValue={current.duration ?? ''} className="input">
          <option value="">{t('anyDuration')}</option>
          <option value="short">{t('durationShort')}</option>
          <option value="medium">{t('durationMedium')}</option>
          <option value="long">{t('durationLong')}</option>
        </select>
      </label>
      <label className="filter-label">
        {t('sort')}
        <select name="sort" defaultValue={current.sort ?? 'recommended'} className="input">
          <option value="recommended">{t('sortRecommended')}</option>
          <option value="price-asc">{t('sortPriceAsc')}</option>
          <option value="price-desc">{t('sortPriceDesc')}</option>
          <option value="duration">{t('sortDuration')}</option>
          <option value="rating">{t('sortRating')}</option>
        </select>
      </label>
      <div className="flex items-end gap-2">
        <noscript>
          <button type="submit" className="btn-primary">
            {t('apply')}
          </button>
        </noscript>
        <a href={action} className="btn-ghost">
          {t('reset')}
        </a>
      </div>
      <AutoSubmit formId="tour-filters" />
    </form>
  )
}
