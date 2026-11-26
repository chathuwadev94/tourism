'use server'

import { after } from 'next/server'
import { z } from 'zod'

import { isLocale } from '@/i18n/config'
import { detailsTable, sendEmail } from '@/lib/email'
import { getPayloadClient } from '@/lib/payload'

import { type FormState, looksLikeBot, zodFieldErrors } from './shared'

const reviewSchema = z.object({
  tourId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(20).max(4000),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(200),
  country: z.string().trim().max(80).optional(),
  travelDate: z
    .string()
    .optional()
    .transform((v) => (v ? `${v}-01` : undefined)) // <input type="month"> → first day of month
    .refine((v) => !v || !Number.isNaN(Date.parse(v))),
  locale: z.string().optional(),
})

/** Reviews are always created as "pending" and need staff approval before they are shown. */
export async function submitReview(_prev: FormState, formData: FormData): Promise<FormState> {
  if (looksLikeBot(formData)) return { status: 'success' }

  const parsed = reviewSchema.safeParse(Object.fromEntries(formData.entries()))
  if (!parsed.success) return { status: 'invalid', fieldErrors: zodFieldErrors(parsed.error.issues) }
  const data = parsed.data

  try {
    const payload = await getPayloadClient()
    const tour = await payload.findByID({ collection: 'tours', id: data.tourId, depth: 0, select: { title: true } })
    if (!tour) return { status: 'error' }

    await payload.create({
      collection: 'reviews',
      data: {
        tour: data.tourId,
        rating: data.rating,
        title: data.title,
        body: data.body,
        name: data.name,
        email: data.email,
        country: data.country || undefined,
        travelDate: data.travelDate,
        locale: isLocale(data.locale) ? data.locale : undefined,
        status: 'pending',
      },
    })

    after(async () => {
      const notify = process.env.ENQUIRY_NOTIFY_EMAIL
      if (notify) {
        await sendEmail({
          to: notify,
          subject: `New review (${data.rating}★) awaiting approval: ${tour.title}`,
          html: detailsTable({ Tour: tour.title, Rating: data.rating, Title: data.title, Review: data.body, Name: data.name }),
        })
      }
    })

    return { status: 'success' }
  } catch (err) {
    console.error('[review] failed', err)
    return { status: 'error' }
  }
}
