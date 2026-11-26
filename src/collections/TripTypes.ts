import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, isStaff } from '../access'
import { slugField } from '../fields/slug'
import { CacheTags, revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

/** Kinds of trips: Cultural, Wildlife & Safari, Beach, Hill Country, Honeymoon, Ayurveda… */
export const TripTypes: CollectionConfig = {
  slug: 'trip-types',
  labels: { singular: 'Trip type', plural: 'Trip types' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order'],
    group: 'Tours',
  },
  defaultSort: 'order',
  access: { read: anyone, create: isStaff, update: isStaff, delete: isAdmin },
  hooks: {
    afterChange: [revalidateAfterChange(CacheTags.tripTypes, CacheTags.tours)],
    afterDelete: [revalidateAfterDelete(CacheTags.tripTypes, CacheTags.tours)],
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    slugField('name'),
    { name: 'summary', type: 'textarea', localized: true, admin: { description: 'Shown on cards (1–2 sentences).' } },
    { name: 'description', type: 'richText', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
