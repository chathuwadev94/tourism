'use server'

import { cookies } from 'next/headers'
import { after } from 'next/server'
import { z } from 'zod'

import { isLocale } from '@/i18n/config'
import { ATTRIBUTION_COOKIE, parseAttribution } from '@/lib/analytics/attribution'
import { detailsTable, sendEmail } from '@/lib/email'
import { getPayloadClient } from '@/lib/payload'

import { type FormState, looksLikeBot, zodFieldErrors } from './shared'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined)

const enquirySchema = z.object({
  type: z.enum(['tour', 'tailor-made', 'contact']),
  tourId: z.coerce.number().int().positive().optional(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: optionalText(40),
  country: optionalText(80),
  travelDate: z
    .string()
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || !Number.isNaN(Date.parse(v))),
  flexibleDates: z.coerce.boolean().optional(),
  adults: z.coerce.number().int().min(1).max(50).optional(),
  children: z.coerce.number().int().min(0).max(50).optional(),
  hotelCategory: z.enum(['3-star', '4-star', '5-star']).optional().or(z.literal('').transform(() => undefined)),
  interests: z.array(z.string().max(40)).max(10).optional(),
  message: optionalText(3000),
  locale: z.string().optional(),
})

export async function submitEnquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  // Pretend success to bots so they don't retry
  if (looksLikeBot(formData)) return { status: 'success' }

  const raw = Object.fromEntries(formData.entries())
  const parsed = enquirySchema.safeParse({
    ...raw,
    tourId: raw.tourId || undefined,
    adults: raw.adults || undefined,
    children: raw.children || undefined,
    flexibleDates: raw.flexibleDates === 'on',
    interests: formData.getAll('interests').map(String),
  })
  if (!parsed.success) return { status: 'invalid', fieldErrors: zodFieldErrors(parsed.error.issues) }

  const data = parsed.data
  const attribution = parseAttribution((await cookies()).get(ATTRIBUTION_COOKIE)?.value)

  try {
    const payload = await getPayloadClient()
    const enquiry = await payload.create({
      collection: 'enquiries',
      depth: 1,
      data: {
        type: data.type,
        status: 'new',
        tour: data.tourId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        country: data.country,
        travelDate: data.travelDate,
        flexibleDates: data.flexibleDates,
        adults: data.adults,
        children: data.children,
        hotelCategory: data.hotelCategory,
        interests: data.interests,
        message: data.message,
        attribution: {
          locale: isLocale(data.locale) ? data.locale : undefined,
          utmSource: attribution.utm_source,
          utmMedium: attribution.utm_medium,
          utmCampaign: attribution.utm_campaign,
          utmTerm: attribution.utm_term,
          utmContent: attribution.utm_content,
          gclid: attribution.gclid,
          fbclid: attribution.fbclid,
          referrer: attribution.referrer,
          landingPage: attribution.landing_page,
        },
      },
    })

    const tourTitle = typeof enquiry.tour === 'object' && enquiry.tour ? enquiry.tour.title : undefined

    // Send emails after the response is returned → the visitor doesn't wait for the email API
    after(async () => {
      const notify = process.env.ENQUIRY_NOTIFY_EMAIL
      if (notify) {
        await sendEmail({
          to: notify,
          replyTo: data.email,
          subject: `New ${data.type} enquiry: ${data.name}${tourTitle ? ` · ${tourTitle}` : ''}`,
          html: detailsTable({ Tour: tourTitle, ...data, Source: attribution.utm_source ?? attribution.referrer }),
        })
      }
      await sendEmail({
        to: data.email,
        subject: 'We received your request',
        html: `<p>Dear ${data.name.replace(/[<>&]/g, '')},</p><p>Thank you for contacting us${tourTitle ? ` about <strong>${tourTitle.replace(/[<>&]/g, '')}</strong>` : ''}. A travel expert will reply within 24 hours.</p>`,
      })
    })

    return { status: 'success' }
  } catch (err) {
    console.error('[enquiry] failed', err)
    return { status: 'error' }
  }
}
