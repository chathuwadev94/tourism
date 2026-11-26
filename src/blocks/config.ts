import type { Block, Field } from 'payload'

/**
 * Page-builder blocks (Admin → Website → Pages → Layout).
 * Editors add/remove/reorder blocks by drag & drop. Each block is rendered by the
 * component with the same `slug` in src/components/blocks.
 */

/** Fields shared by every block. */
const common = (defaults?: { heading?: string }): Field[] => [
  {
    type: 'row',
    fields: [
      {
        name: 'heading',
        type: 'text',
        localized: true,
        admin: {
          width: '50%',
          placeholder: defaults?.heading,
          description: 'Leave empty for the default title. Wrap a word in *stars* to colour it, e.g. "Top *destinations*".',
        },
      },
      {
        name: 'background',
        type: 'select',
        defaultValue: 'default',
        admin: { width: '25%' },
        options: [
          { label: 'Default', value: 'default' },
          { label: 'White', value: 'white' },
          { label: 'Sea tint', value: 'tinted' },
          { label: 'Deep ocean (dark)', value: 'dark' },
        ],
      },
      {
        name: 'hidden',
        type: 'checkbox',
        label: 'Hide this block',
        admin: { width: '25%', style: { alignSelf: 'center' } },
      },
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'eyebrow',
        label: 'Small label',
        type: 'text',
        localized: true,
        admin: { width: '50%', description: 'Short line above the heading, e.g. "Plan your dream holiday".' },
      },
      { name: 'subheading', type: 'textarea', localized: true, admin: { width: '50%' } },
    ],
  },
]

const link = (name = 'link', label = 'Button link'): Field => ({
  name,
  label,
  type: 'text',
  admin: { description: 'Site path like "/tours" or a full URL.' },
  validate: (value: string | null | undefined) =>
    !value || /^(\/|https?:\/\/)/.test(value) || 'Must start with "/" or "https://"',
})

export const HeroSliderBlock: Block = {
  slug: 'heroSlider',
  imageURL: '/admin-blocks/heroSlider.svg',
  imageAltText: 'heroSlider layout preview',
  interfaceName: 'HeroSliderBlock',
  labels: { singular: 'Hero slider', plural: 'Hero sliders' },
  fields: [
    { name: 'hidden', type: 'checkbox', label: 'Hide this block' },
    {
      name: 'slides',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      labels: { singular: 'Slide', plural: 'Slides' },
      admin: { initCollapsed: true, components: { RowLabel: './components/admin/TitleRowLabel#TitleRowLabel' } },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              required: true,
              filterOptions: { mimeType: { contains: 'image' } },
              admin: {
                width: '50%',
                description: 'Landscape, ≥ 1920px. Shown first, on phones instead of video, and as video poster.',
              },
            },
            {
              name: 'video',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'video' } },
              admin: { width: '50%', description: 'Optional muted clip (MP4/WebM, 10–30 s, < 6 MB). Desktop only.' },
            },
          ],
        },
        {
          name: 'eyebrow',
          label: 'Greeting (script font)',
          type: 'text',
          localized: true,
          admin: { description: 'Optional, shown above the title in the script font, e.g. "Ayubowan".' },
        },
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'subtitle', type: 'textarea', localized: true },
        {
          type: 'row',
          fields: [{ name: 'ctaLabel', label: 'Button text', type: 'text', localized: true }, link('ctaLink')],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'align',
          label: 'Text position',
          type: 'select',
          defaultValue: 'center',
          options: [
            { label: 'Centre', value: 'center' },
            { label: 'Left', value: 'left' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'wave',
          label: 'Wave edge at the bottom',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '50%', style: { alignSelf: 'center' } },
        },
      ],
    },
    {
      name: 'interval',
      label: 'Seconds per slide',
      type: 'number',
      defaultValue: 7,
      min: 3,
      max: 20,
      admin: { description: 'Video slides stay until the clip ends.' },
    },
  ],
}

export const TripTypesBlock: Block = {
  slug: 'tripTypes',
  imageURL: '/admin-blocks/tripTypes.svg',
  imageAltText: 'tripTypes layout preview',
  interfaceName: 'TripTypesBlock',
  labels: { singular: 'Trip types', plural: 'Trip types' },
  fields: [...common({ heading: 'Find your kind of trip' })],
}

export const FeaturedToursBlock: Block = {
  slug: 'featuredTours',
  imageURL: '/admin-blocks/featuredTours.svg',
  imageAltText: 'featuredTours layout preview',
  interfaceName: 'FeaturedToursBlock',
  labels: { singular: 'Tours', plural: 'Tours' },
  fields: [
    ...common({ heading: 'Popular tours' }),
    {
      type: 'row',
      fields: [
        {
          name: 'source',
          type: 'select',
          defaultValue: 'featured',
          required: true,
          admin: { width: '50%' },
          options: [
            { label: 'Tours marked as "featured"', value: 'featured' },
            { label: 'Choose tours manually', value: 'manual' },
            { label: 'Tours of one trip type', value: 'tripType' },
          ],
        },
        { name: 'limit', type: 'number', defaultValue: 6, min: 1, max: 12, admin: { width: '25%' } },
        { name: 'showViewAll', type: 'checkbox', defaultValue: true, label: '"View all" button', admin: { width: '25%' } },
      ],
    },
    {
      name: 'tours',
      type: 'relationship',
      relationTo: 'tours',
      hasMany: true,
      admin: { condition: (_, s) => s?.source === 'manual', description: 'Drag to change the order.' },
    },
    {
      name: 'tripType',
      type: 'relationship',
      relationTo: 'trip-types',
      admin: { condition: (_, s) => s?.source === 'tripType' },
    },
  ],
}

export const DestinationsBlock: Block = {
  slug: 'destinations',
  imageURL: '/admin-blocks/destinations.svg',
  imageAltText: 'destinations layout preview',
  interfaceName: 'DestinationsBlock',
  labels: { singular: 'Best destinations', plural: 'Best destinations' },
  fields: [
    ...common({ heading: 'Top destinations' }),
    {
      type: 'row',
      fields: [
        {
          name: 'source',
          type: 'select',
          defaultValue: 'manual',
          required: true,
          admin: { width: '50%' },
          options: [
            { label: 'Choose destinations manually', value: 'manual' },
            { label: 'All destinations (A–Z)', value: 'all' },
          ],
        },
        { name: 'limit', type: 'number', defaultValue: 6, min: 1, max: 12, admin: { width: '25%' } },
        {
          name: 'layout',
          type: 'select',
          defaultValue: 'mosaic',
          admin: { width: '25%' },
          options: [
            { label: 'Mosaic (first one large)', value: 'mosaic' },
            { label: 'Grid', value: 'grid' },
          ],
        },
      ],
    },
    {
      name: 'destinations',
      type: 'relationship',
      relationTo: 'destinations',
      hasMany: true,
      admin: { condition: (_, s) => s?.source === 'manual', description: 'Drag to change the order.' },
    },
  ],
}

export const OffersBlock: Block = {
  slug: 'offers',
  imageURL: '/admin-blocks/offers.svg',
  imageAltText: 'offers layout preview',
  interfaceName: 'OffersBlock',
  labels: { singular: 'Special offers', plural: 'Special offers' },
  fields: [
    ...common({ heading: 'Special offers' }),
    {
      name: 'offers',
      type: 'relationship',
      relationTo: 'offers',
      hasMany: true,
      admin: {
        description: 'Leave empty to show all active offers automatically. Expired offers are always hidden.',
      },
    },
    { name: 'limit', type: 'number', defaultValue: 3, min: 1, max: 6 },
  ],
}

export const WhyUsBlock: Block = {
  slug: 'whyUs',
  imageURL: '/admin-blocks/whyUs.svg',
  imageAltText: 'whyUs layout preview',
  interfaceName: 'WhyUsBlock',
  labels: { singular: 'Why travel with us', plural: 'Why travel with us' },
  fields: [
    ...common({ heading: 'Why travel with us' }),
    {
      name: 'items',
      type: 'array',
      maxRows: 8,
      admin: { description: 'Leave empty to use the 4 default reasons.' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'icon',
              type: 'select',
              defaultValue: 'star',
              admin: { width: '25%' },
              options: ['star', 'map', 'car', 'heart', 'shield', 'chat', 'leaf', 'calendar'].map((v) => ({ label: v, value: v })),
            },
            { name: 'title', type: 'text', required: true, localized: true, admin: { width: '75%' } },
          ],
        },
        { name: 'body', type: 'textarea', localized: true },
      ],
    },
  ],
}

export const ReviewsBlock: Block = {
  slug: 'reviews',
  imageURL: '/admin-blocks/reviews.svg',
  imageAltText: 'reviews layout preview',
  interfaceName: 'ReviewsBlock',
  labels: { singular: 'Reviews', plural: 'Reviews' },
  fields: [
    ...common({ heading: 'What our travellers say' }),
    { name: 'limit', type: 'number', defaultValue: 3, min: 1, max: 9 },
  ],
}

export const CallToActionBlock: Block = {
  slug: 'callToAction',
  imageURL: '/admin-blocks/callToAction.svg',
  imageAltText: 'callToAction layout preview',
  interfaceName: 'CallToActionBlock',
  labels: { singular: 'Call to action banner', plural: 'Call to action banners' },
  fields: [
    { name: 'hidden', type: 'checkbox', label: 'Hide this block' },
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'body', type: 'textarea', localized: true },
    {
      type: 'row',
      fields: [{ name: 'buttonLabel', type: 'text', localized: true }, link('buttonLink')],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Optional background image (otherwise a solid colour).' },
    },
  ],
}

export const ContentBlock: Block = {
  slug: 'content',
  imageURL: '/admin-blocks/content.svg',
  imageAltText: 'content layout preview',
  interfaceName: 'ContentBlock',
  labels: { singular: 'Text', plural: 'Text' },
  fields: [...common(), { name: 'content', type: 'richText', localized: true }],
}

export const pageBlocks: Block[] = [
  HeroSliderBlock,
  TripTypesBlock,
  FeaturedToursBlock,
  DestinationsBlock,
  OffersBlock,
  WhyUsBlock,
  ReviewsBlock,
  CallToActionBlock,
  ContentBlock,
]
