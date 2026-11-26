import type { CollectionConfig, Field, FieldHook } from 'payload'

import { isAdmin, isStaff, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { CacheTags, revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

/** A list of short localized strings, e.g. highlights or inclusions. */
const textList = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'array',
  admin: { description, initCollapsed: true },
  fields: [{ name: 'text', type: 'text', required: true, localized: true }],
})

/**
 * Rating fields are maintained by the Reviews hook (direct DB write). Normal saves — including
 * publishing an older draft version — must never overwrite them with stale values.
 */
const keepSystemValue: FieldHook = async ({ value, originalDoc, field, req }) => {
  const name = 'name' in field ? field.name : undefined
  if (!originalDoc?.id || !name) return value
  // Read the live row: with drafts enabled `originalDoc` comes from the latest *version*,
  // which doesn't contain the counters written directly by the Reviews hook.
  const current = await req.payload.db.findOne<{ id: number } & Record<string, unknown>>({
    collection: 'tours',
    where: { id: { equals: originalDoc.id } },
    req,
  })
  return current?.[name] ?? value
}

export const Tours: CollectionConfig = {
  slug: 'tours',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'durationDays', 'startingPrice', 'featured', '_status'],
    group: 'Tours',
    listSearchableFields: ['title', 'slug'],
  },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isAdmin },
  // Draft → preview → publish workflow, with version history
  versions: { drafts: true, maxPerDoc: 25 },
  hooks: {
    afterChange: [revalidateAfterChange(CacheTags.tours)],
    afterDelete: [revalidateAfterDelete(CacheTags.tours)],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true },
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              localized: true,
              admin: { description: 'Short teaser shown on tour cards and search results (≈160 characters).' },
            },
            { name: 'description', type: 'richText', localized: true },
            textList('highlights', 'Highlights', 'Key selling points shown as a bullet list.'),
            {
              type: 'row',
              fields: [
                { name: 'tripTypes', type: 'relationship', relationTo: 'trip-types', hasMany: true, required: true },
                { name: 'destinations', type: 'relationship', relationTo: 'destinations', hasMany: true },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'durationDays', type: 'number', required: true, min: 1, admin: { width: '33%' } },
                { name: 'durationNights', type: 'number', min: 0, admin: { width: '33%' } },
                {
                  name: 'difficulty',
                  type: 'select',
                  defaultValue: 'easy',
                  admin: { width: '33%' },
                  options: [
                    { label: 'Easy', value: 'easy' },
                    { label: 'Moderate', value: 'moderate' },
                    { label: 'Challenging', value: 'challenging' },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'groupSizeMin', type: 'number', min: 1, defaultValue: 1 },
                { name: 'groupSizeMax', type: 'number', min: 1 },
              ],
            },
          ],
        },
        {
          label: 'Media',
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: { description: 'Main image (landscape, at least 1920px wide). Used on cards and social shares.' },
            },
            { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
            {
              name: 'video',
              type: 'group',
              admin: {
                description:
                  'Short clips (< 30 s) can be uploaded. For longer videos use YouTube: it loads only when the visitor presses play.',
              },
              fields: [
                {
                  name: 'source',
                  type: 'radio',
                  defaultValue: 'none',
                  options: [
                    { label: 'None', value: 'none' },
                    { label: 'Uploaded file', value: 'upload' },
                    { label: 'YouTube', value: 'youtube' },
                  ],
                },
                {
                  name: 'file',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: { mimeType: { contains: 'video' } },
                  admin: { condition: (_, sibling) => sibling?.source === 'upload' },
                },
                {
                  name: 'youtubeId',
                  type: 'text',
                  admin: {
                    condition: (_, sibling) => sibling?.source === 'youtube',
                    description: 'The ID from the URL, e.g. "dQw4w9WgXcQ" from youtube.com/watch?v=dQw4w9WgXcQ',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Itinerary',
          fields: [
            {
              name: 'itinerary',
              type: 'array',
              labels: { singular: 'Day', plural: 'Days' },
              admin: {
                initCollapsed: true,
                components: { RowLabel: './components/admin/ItineraryRowLabel#ItineraryRowLabel' },
              },
              fields: [
                { name: 'title', type: 'text', required: true, localized: true },
                { name: 'description', type: 'richText', localized: true },
                { name: 'destinations', type: 'relationship', relationTo: 'destinations', hasMany: true },
                textList('activities', 'Activities'),
                {
                  type: 'row',
                  fields: [
                    { name: 'accommodation', type: 'text', localized: true },
                    { name: 'travelTime', type: 'text', localized: true, admin: { description: 'e.g. "3 h drive"' } },
                  ],
                },
                {
                  name: 'meals',
                  type: 'select',
                  hasMany: true,
                  options: [
                    { label: 'Breakfast', value: 'breakfast' },
                    { label: 'Lunch', value: 'lunch' },
                    { label: 'Dinner', value: 'dinner' },
                  ],
                },
                { name: 'images', type: 'upload', relationTo: 'media', hasMany: true },
              ],
            },
          ],
        },
        {
          label: 'Pricing & details',
          fields: [
            {
              name: 'startingPrice',
              type: 'number',
              required: true,
              min: 0,
              admin: { description: 'Lowest price per person in USD ("from" price on cards).' },
            },
            {
              name: 'priceTiers',
              type: 'array',
              admin: { description: 'e.g. "2 travellers / 4★ hotels" → 1450', initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, localized: true },
                    { name: 'pricePerPerson', type: 'number', required: true, min: 0 },
                  ],
                },
              ],
            },
            textList('inclusions', 'Included'),
            textList('exclusions', 'Not included'),
            {
              name: 'faqs',
              type: 'array',
              admin: { initCollapsed: true },
              fields: [
                { name: 'question', type: 'text', required: true, localized: true },
                { name: 'answer', type: 'textarea', required: true, localized: true },
              ],
            },
            { name: 'relatedTours', type: 'relationship', relationTo: 'tours', hasMany: true, maxRows: 3 },
          ],
        },
      ],
    },
    slugField('title'),
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Show on the home page.' },
    },
    {
      type: 'row',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'ratingAverage',
          type: 'number',
          defaultValue: 0,
          admin: { readOnly: true, description: 'Calculated from approved reviews.' },
          hooks: { beforeChange: [keepSystemValue] },
        },
        {
          name: 'ratingCount',
          type: 'number',
          defaultValue: 0,
          admin: { readOnly: true },
          hooks: { beforeChange: [keepSystemValue] },
        },
      ],
    },
  ],
}
