import { postgresAdapter } from '@payloadcms/db-postgres'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Destinations } from './collections/Destinations'
import { Enquiries } from './collections/Enquiries'
import { Media } from './collections/Media'
import { Offers } from './collections/Offers'
import { Pages } from './collections/Pages'
import { Reviews } from './collections/Reviews'
import { Tours } from './collections/Tours'
import { TripTypes } from './collections/TripTypes'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { defaultLocale, localeLabels, locales } from './i18n/config'
import { SITE_NAME } from './lib/site'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  // No `serverURL`: keeps media URLs relative ("/api/media/file/…") so next/image treats them as local.
  // (With Vercel Blob enabled, media URLs point straight at the Blob CDN.)
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ` · ${SITE_NAME} admin` },
    // Directus-inspired admin: own logo, content dashboard, theme in app/(payload)/custom.scss
    components: {
      graphics: {
        Logo: './components/admin/Logo#Logo',
        Icon: './components/admin/Icon#Icon',
      },
      // Replaces the default card list with a Directus-like content overview
      views: { dashboard: { Component: './components/admin/Dashboard#Dashboard' } },
    },
    theme: 'light',
  },
  collections: [Pages, Tours, TripTypes, Destinations, Offers, Reviews, Enquiries, Media, Users],
  globals: [SiteSettings],
  // Content is translated per field in the admin (language switcher at the top of each document).
  // Missing translations fall back to English.
  localization: {
    locales: locales.map((code) => ({ code, label: localeLabels[code] })),
    defaultLocale,
    fallback: true,
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Local dev auto-syncs the schema ("push" mode). Production/preview deployments run the
    // committed migrations once, before `next build` (see the "build:vercel" script + vercel.json).
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['tours', 'destinations', 'trip-types', 'pages'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => {
        const d = doc as { title?: string; name?: string }
        return `${d.title ?? d.name ?? ''} | ${SITE_NAME}`
      },
      generateDescription: ({ doc }) => (doc as { summary?: string }).summary ?? '',
    }),
    // Media is stored on Vercel Blob (CDN) when BLOB_READ_WRITE_TOKEN is set; local disk otherwise.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      token: process.env.BLOB_READ_WRITE_TOKEN,
      alwaysInsertFields: true,
      // Upload straight from the browser to Blob → no 4.5 MB serverless body limit (needed for videos)
      clientUploads: true,
      collections: {
        // Serve files directly from the Blob CDN instead of proxying through our functions
        media: { disablePayloadAccessControl: true },
      },
    }),
  ],
})
