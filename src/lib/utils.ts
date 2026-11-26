import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

import type { Media } from '@/payload-types'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

/** Payload relationships are either an ID or the populated document. Returns the doc or null. */
export function populated<T extends { id: number | string }>(value: number | string | T | null | undefined): T | null {
  return value && typeof value === 'object' ? value : null
}

export function populatedList<T extends { id: number | string }>(values: (number | string | T)[] | null | undefined): T[] {
  return (values ?? []).filter((v): v is T => Boolean(v) && typeof v === 'object')
}

export const isImage = (media: Media | null | undefined): media is Media =>
  Boolean(media?.url && media.mimeType?.startsWith('image/'))

export const isVideo = (media: Media | null | undefined): media is Media =>
  Boolean(media?.url && media.mimeType?.startsWith('video/'))

export function formatPrice(amount: number, locale: string, currency = 'USD') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
}

/** Absolute URL for a media file (needed for Open Graph / JSON-LD). */
export function absoluteUrl(pathOrUrl: string, base: string) {
  return pathOrUrl.startsWith('http') ? pathOrUrl : `${base}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}
