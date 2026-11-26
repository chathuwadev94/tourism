import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, isStaff } from '../access'
import { CacheTags, revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

/** Promotions shown in the "Special offers" block. They hide automatically after `validUntil`. */
export const Offers: CollectionConfig = {
  slug: 'offers',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'badge', 'tour', 'validUntil', 'active'],
    group: 'Tours',
  },
  defaultSort: 'order',
  access: { read: anyone, create: isStaff, update: isStaff, delete: isAdmin },
  hooks: {
    afterChange: [revalidateAfterChange(CacheTags.offers, CacheTags.pages)],
    afterDelete: [revalidateAfterDelete(CacheTags.offers, CacheTags.pages)],
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      type: 'row',
      fields: [
        {
          name: 'badge',
          type: 'text',
          localized: true,
          admin: { width: '50%', description: 'Short highlight, e.g. "15% OFF" or "Free night".' },
        },
        {
          name: 'priceNote',
          type: 'text',
          localized: true,
          admin: { width: '50%', description: 'e.g. "From $1,090 instead of $1,290".' },
        },
      ],
    },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'tour',
          type: 'relationship',
          relationTo: 'tours',
          admin: { width: '50%', description: 'The button links to this tour…' },
        },
        {
          name: 'link',
          type: 'text',
          admin: { width: '50%', description: '…or to this link if no tour is selected.' },
          validate: (value: string | null | undefined) =>
            !value || /^(\/|https?:\/\/)/.test(value) || 'Must start with "/" or "https://"',
        },
      ],
    },
    {
      type: 'row',
      admin: { position: 'sidebar' },
      fields: [
        { name: 'validFrom', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
        { name: 'validUntil', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
      ],
    },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
