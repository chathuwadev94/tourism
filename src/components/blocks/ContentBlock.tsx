import type { ContentBlock as ContentBlockData } from '@/payload-types'

import { RichText } from '../ui/RichText'
import { BlockSection } from './BlockSection'

export function ContentBlock({ block }: { block: ContentBlockData }) {
  return (
    <BlockSection background={block.background} eyebrow={block.eyebrow} heading={block.heading} subheading={block.subheading}>
      <RichText data={block.content} className="max-w-3xl" />
    </BlockSection>
  )
}
