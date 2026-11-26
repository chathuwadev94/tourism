'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { track } from '@/lib/analytics/events'

/** Submits the filter form on change via client-side navigation (no full reload). */
export function AutoSubmit({ formId }: { formId: string }) {
  const router = useRouter()

  useEffect(() => {
    const form = document.getElementById(formId) as HTMLFormElement | null
    if (!form) return
    const onChange = () => {
      const data = new FormData(form)
      const params = new URLSearchParams()
      for (const [key, value] of data.entries()) {
        if (typeof value === 'string' && value && !(key === 'sort' && value === 'recommended')) params.set(key, value)
      }
      track('filter_tours', {
        filter_type: params.get('type') ?? undefined,
        filter_destination: params.get('destination') ?? undefined,
        filter_duration: params.get('duration') ?? undefined,
        sort: params.get('sort') ?? undefined,
      })
      const query = params.toString()
      router.push(`${form.getAttribute('action')}${query ? `?${query}` : ''}`, { scroll: false })
    }
    form.addEventListener('change', onChange)
    return () => form.removeEventListener('change', onChange)
  }, [formId, router])

  return null
}
