import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig, PayloadRequest } from 'payload'

import { isAdmin, isStaff } from '../access'
import { CacheTags, revalidate } from '../hooks/revalidate'

const relId = (value: unknown): number | string | undefined => {
  if (value && typeof value === 'object' && 'id' in value) return (value as { id: number | string }).id
  return value as number | string | undefined
}

/**
 * Keeps Tour.ratingAverage / ratingCount in sync with approved reviews (used on cards & JSON-LD).
 * `req` MUST be passed to nested operations so they run in the same DB transaction as the review
 * write; otherwise the tour update waits on the review's foreign-key lock forever (deadlock).
 */
const updateTourRating = async (req: PayloadRequest, tourId: number | string | undefined) => {
  if (!tourId) return
  const { payload } = req
  const { docs } = await payload.find({
    req,
    collection: 'reviews',
    where: { and: [{ tour: { equals: tourId } }, { status: { equals: 'approved' } }] },
    select: { rating: true },
    pagination: false,
    depth: 0,
  })
  const count = docs.length
  const average = count ? Math.round((docs.reduce((sum, r) => sum + (r.rating ?? 0), 0) / count) * 10) / 10 : 0

  // Direct DB write (same transaction via req): rating counters are system fields, so the full
  // tour must not be re-validated (a tour with e.g. a missing image would otherwise block
  // approving/deleting reviews). Tours' field hooks keep these values when a draft is published.
  await payload.db.updateOne({
    req,
    collection: 'tours',
    id: tourId,
    data: { ratingAverage: average, ratingCount: count },
    returning: false,
  })
}

const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req, context }) => {
  const statusChanged = doc.status !== previousDoc?.status
  const ratingChanged = doc.rating !== previousDoc?.rating
  if (statusChanged || ratingChanged) {
    await updateTourRating(req, relId(doc.tour))
    const previousTour = relId(previousDoc?.tour)
    if (previousTour && previousTour !== relId(doc.tour)) await updateTourRating(req, previousTour)
  }
  if (!context.disableRevalidate) revalidate(CacheTags.reviews, CacheTags.tours)
  return doc
}

const afterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await updateTourRating(req, relId(doc.tour))
  revalidate(CacheTags.reviews, CacheTags.tours)
  return doc
}

/**
 * Traveller reviews. Submitted from the website as "pending" and published only after staff approval.
 * Public reads go through the frontend data layer, which only ever selects approved reviews
 * and never exposes the reviewer's email.
 */
export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'tour', 'rating', 'name', 'status', 'createdAt'],
    group: 'Customers',
    description: 'Approve reviews to publish them on the website.',
  },
  defaultSort: '-createdAt',
  access: {
    read: isStaff,
    // Created by the website via a server action (validated, overrideAccess)
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  hooks: { afterChange: [afterChange], afterDelete: [afterDelete] },
  fields: [
    { name: 'tour', type: 'relationship', relationTo: 'tours', required: true, index: true },
    {
      type: 'row',
      fields: [
        { name: 'rating', type: 'number', required: true, min: 1, max: 5 },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'pending',
          index: true,
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Approved', value: 'approved' },
            { label: 'Rejected', value: 'rejected' },
          ],
        },
      ],
    },
    { name: 'title', type: 'text', required: true },
    { name: 'body', type: 'textarea', required: true },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email', required: true, admin: { description: 'Never shown publicly.' } },
        { name: 'country', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'travelDate', type: 'date', admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' } } },
        { name: 'locale', type: 'text', admin: { readOnly: true, description: 'Language the review was written in.' } },
      ],
    },
    {
      name: 'adminReply',
      type: 'textarea',
      admin: { description: 'Optional public reply shown under the review.' },
    },
  ],
}
