import type { CollectionConfig } from 'payload'

import { isAdmin, isStaff, publishedOrStaff } from '../access'
import { pageBlocks } from '../blocks/config'
import { slugField } from '../fields/slug'
import { CacheTags, revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { HOME_SLUG, previewUrl, RESERVED_SLUGS } from '../lib/preview'

/**
 * Website pages built from blocks (Directus-style page builder).
 * - The page with slug "home" is the home page ("/"); every other page lives at "/{slug}".
 * - Live preview: the page renders next to the form and updates while you type (draft autosave).
 * - Drafts: changes stay private until "Publish".
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Website',
    description: 'Build pages from blocks. Drag blocks to reorder; the preview on the right updates as you type.',
    listSearchableFields: ['title', 'slug'],
    livePreview: {
      url: ({ data, locale, req }) => previewUrl({ slug: data?.slug as string, locale: locale?.code, req }),
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 834, height: 1112 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
    preview: (data, { locale, req }) => previewUrl({ slug: data?.slug as string, locale, req }),
  },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isAdmin },
  versions: {
    // Autosave keeps the live preview in sync while typing; visitors only see published versions
    drafts: { autosave: { interval: 800 } },
    maxPerDoc: 30,
  },
  hooks: {
    afterChange: [revalidateAfterChange(CacheTags.pages)],
    afterDelete: [revalidateAfterDelete(CacheTags.pages)],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Layout',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true },
            {
              name: 'layout',
              label: 'Blocks',
              labels: { singular: 'Block', plural: 'Blocks' },
              type: 'blocks',
              blocks: pageBlocks,
              admin: { initCollapsed: true },
            },
          ],
        },
      ],
    },
    slugField('title', {
      reserved: RESERVED_SLUGS,
      description: `URL of the page, e.g. "about-us" → /about-us. Use "${HOME_SLUG}" for the home page.`,
    }),
  ],
}
