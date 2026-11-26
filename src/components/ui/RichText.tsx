import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'

import { cn } from '@/lib/utils'

/** Server-rendered Payload rich text (zero client JS), styled with Tailwind Typography. */
export function RichText({ data, className }: { data: unknown; className?: string }) {
  if (!data || typeof data !== 'object' || !('root' in data)) return null
  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      className={cn('prose prose-stone max-w-none prose-headings:font-display prose-a:text-primary-700', className)}
    />
  )
}
