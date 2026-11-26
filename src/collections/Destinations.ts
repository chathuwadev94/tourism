import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, isStaff } from '../access'
import { slugField } from '../fields/slug'
import { CacheTags, revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const Destinations: CollectionConfig = {
  slug: 'destinations',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'region', 'slug'],
    group: 'Tours',
  },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isAdmin },
  hooks: {
    afterChange: [revalidateAfterChange(CacheTags.destinations, CacheTags.tours)],
    afterDelete: [revalidateAfterDelete(CacheTags.destinations, CacheTags.tours)],
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    slugField('name'),
    {
      name: 'region',
      type: 'select',
      options: [
        { label: 'Cultural Triangle', value: 'cultural-triangle' },
        { label: 'Hill Country', value: 'hill-country' },
        { label: 'South Coast', value: 'south-coast' },
        { label: 'East Coast', value: 'east-coast' },
        { label: 'West Coast', value: 'west-coast' },
        { label: 'North', value: 'north' },
      ],
    },
    { name: 'summary', type: 'textarea', localized: true },
    { name: 'description', type: 'richText', localized: true },
    { name: 'coverImage', type: 'upload', relationTo: 'media' },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
    {
      name: 'location',
      type: 'group',
      admin: { description: 'Used for maps and structured data.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'lat', type: 'number' },
            { name: 'lng', type: 'number' },
          ],
        },
      ],
    },
  ],
}
