import type { Field, FieldHook } from 'payload'

export const slugify = (value: string): string =>
  value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')

const formatSlug =
  (fallbackField: string): FieldHook =>
  ({ value, data, originalDoc }) => {
    if (typeof value === 'string' && value.length > 0) return slugify(value)
    const source = data?.[fallbackField] ?? originalDoc?.[fallbackField]
    return typeof source === 'string' ? slugify(source) : value
  }

/**
 * URL slug shared by all locales (one URL per document, language comes from the path prefix).
 * Auto-generated from `fallbackField` when left empty.
 */
export const slugField = (
  fallbackField = 'title',
  options: { description?: string; reserved?: string[] } = {},
): Field => ({
  name: 'slug',
  type: 'text',
  index: true,
  unique: true,
  admin: {
    position: 'sidebar',
    description: options.description ?? 'URL part, e.g. "cultural-triangle-7-days". Leave empty to generate from the title.',
  },
  hooks: { beforeValidate: [formatSlug(fallbackField)] },
  validate: (value: string | null | undefined) =>
    value && options.reserved?.includes(value) ? `"${value}" is used by a built-in page. Choose another URL.` : true,
})
