import type { Field, GlobalConfig } from 'payload'

import { anyone, isAdmin } from '../access'
import { CacheTags, revalidateGlobal } from '../hooks/revalidate'
import { previewUrl } from '../lib/preview'
import { defaultTheme, fontOptions, isHexColor, radiusOptions, scriptFontOptions } from '../lib/theme'

const color = (name: string, label: string, description: string): Field => ({
  name,
  label,
  type: 'text',
  required: true,
  defaultValue: defaultTheme[name as keyof typeof defaultTheme] as string,
  validate: (value: unknown) => isHexColor(value) || 'Use a hex colour like #0f8a5f',
  admin: { description, width: '50%', components: { Field: './components/admin/ColorField#ColorField' } },
})

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: {
    group: 'Website',
    description: 'Design changes show instantly in the live preview (eye icon) and go live on Save.',
    livePreview: {
      url: ({ req, locale }) => previewUrl({ slug: 'home', locale: locale?.code, req }),
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal(CacheTags.settings)] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            { name: 'siteName', type: 'text', required: true, defaultValue: 'Lanka Tours' },
            { name: 'tagline', type: 'text', localized: true },
            {
              name: 'defaultShareImage',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Fallback image for social sharing (1200×630).' },
            },
          ],
        },
        {
          label: 'Design',
          description: 'Brand colours and fonts used across the whole website.',
          fields: [
            {
              name: 'theme',
              type: 'group',
              label: false,
              fields: [
                {
                  type: 'collapsible',
                  label: 'Colours',
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        color('primary', 'Primary (green)', 'Buttons, links and highlighted words.'),
                        color('sea', 'Sea / accent', 'Small labels, icons and secondary accents.'),
                      ],
                    },
                    {
                      type: 'row',
                      fields: [
                        color('sand', 'Sand / warm accent', 'Offer badges, rating stars.'),
                        color('deep', 'Deep ocean (dark)', 'Dark sections and the footer.'),
                      ],
                    },
                    {
                      type: 'row',
                      fields: [
                        color('surface', 'Page background', 'Very light colour behind everything.'),
                        color('ink', 'Text', 'Headings and body text.'),
                      ],
                    },
                  ],
                },
                {
                  type: 'collapsible',
                  label: 'Fonts & style',
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'headingFont',
                          type: 'select',
                          required: true,
                          defaultValue: defaultTheme.headingFont,
                          options: [...fontOptions],
                          admin: { width: '33%' },
                        },
                        {
                          name: 'bodyFont',
                          type: 'select',
                          required: true,
                          defaultValue: defaultTheme.bodyFont,
                          options: [...fontOptions],
                          admin: { width: '33%' },
                        },
                        {
                          name: 'scriptFont',
                          type: 'select',
                          required: true,
                          defaultValue: defaultTheme.scriptFont,
                          options: [...scriptFontOptions],
                          admin: { width: '33%', description: 'Used for the small greeting above hero titles (e.g. "Ayubowan").' },
                        },
                      ],
                    },
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'radius',
                          label: 'Corner style',
                          type: 'select',
                          required: true,
                          defaultValue: defaultTheme.radius,
                          options: [...radiusOptions],
                          admin: { width: '50%' },
                        },
                        {
                          name: 'animations',
                          label: 'Scroll animations',
                          type: 'checkbox',
                          defaultValue: defaultTheme.animations,
                          admin: { width: '50%', description: 'Sections fade in while scrolling (disabled automatically for visitors who prefer reduced motion).' },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'email', type: 'email' },
            { name: 'phone', type: 'text' },
            {
              name: 'whatsapp',
              type: 'text',
              admin: { description: 'International format without + or spaces, e.g. 94771234567' },
            },
            { name: 'address', type: 'textarea' },
            {
              name: 'social',
              type: 'group',
              fields: [
                { name: 'facebook', type: 'text' },
                { name: 'instagram', type: 'text' },
                { name: 'youtube', type: 'text' },
                { name: 'tripadvisor', type: 'text' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
