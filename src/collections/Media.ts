import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import sharp from 'sharp'

import { anyone, isStaff } from '../access'
import { CacheTags, revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

/**
 * Generates a tiny (~300 byte) blurred placeholder so images fade in smoothly
 * without layout shift. Stored on the document and passed to next/image `blurDataURL`.
 */
const generateBlurPlaceholder: CollectionBeforeChangeHook = async ({ data, req }) => {
  const file = req.file
  if (!file?.data || !file.mimetype?.startsWith('image/') || file.mimetype.includes('svg')) return data
  try {
    const buffer = await sharp(file.data).resize(16, 16, { fit: 'inside' }).webp({ quality: 40 }).toBuffer()
    data.blurDataURL = `data:image/webp;base64,${buffer.toString('base64')}`
  } catch (err) {
    req.payload.logger.warn({ err, msg: 'Could not generate blur placeholder' })
  }
  return data
}

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Content',
    defaultColumns: ['filename', 'alt', 'mimeType', 'updatedAt'],
  },
  access: {
    read: anyone,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  hooks: {
    beforeChange: [generateBlurPlaceholder],
    // alt text / focal point changes must refresh every page that shows the image
    afterChange: [revalidateAfterChange(...Object.values(CacheTags))],
    afterDelete: [revalidateAfterDelete(...Object.values(CacheTags))],
  },
  upload: {
    mimeTypes: ['image/*', 'video/mp4', 'video/webm'],
    focalPoint: true,
    // next/image (Vercel Image Optimization) does responsive resizing + AVIF/WebP at request time.
    // We only pre-generate what the admin UI and social sharing need.
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, formatOptions: { format: 'webp', options: { quality: 70 } } },
      // 1200×630 is the recommended Open Graph / Twitter card size
      { name: 'og', width: 1200, height: 630, formatOptions: { format: 'jpeg', options: { quality: 80 } } },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      admin: { description: 'Describe the image for SEO and screen readers, e.g. "Sigiriya rock fortress at sunrise".' },
    },
    { name: 'caption', type: 'text', localized: true },
    {
      name: 'credit',
      type: 'text',
      admin: {
        description:
          'Photographer / licence, e.g. "Photo: Jane Doe, CC BY-SA 4.0". Required for Creative Commons images; shown on the image.',
      },
    },
    {
      name: 'blurDataURL',
      type: 'text',
      admin: { hidden: true },
    },
  ],
}
