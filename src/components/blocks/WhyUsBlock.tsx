import { getTranslations } from 'next-intl/server'

import type { WhyUsBlock as WhyUsBlockData } from '@/payload-types'

import { BlockSection, stagger } from './BlockSection'

// Simple 24×24 stroke icons (no icon library → no extra JS/CSS)
const icons: Record<string, string> = {
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14',
  car: 'M5 13l1.5-4.5A2 2 0 018.4 7h7.2a2 2 0 011.9 1.5L19 13m-14 0h14m-14 0v4h2m12-4v4h-2M7 17a1 1 0 102 0 1 1 0 00-2 0zm8 0a1 1 0 102 0 1 1 0 00-2 0z',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
  shield: 'M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z',
  chat: 'M4 5h16v11H8l-4 4V5z',
  leaf: 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4m8-4v4',
}

export async function WhyUsBlock({ block }: { block: WhyUsBlockData }) {
  const t = await getTranslations('Home')
  const defaults = ([1, 2, 3, 4] as const).map((n, i) => ({
    id: String(n),
    icon: ['map', 'car', 'calendar', 'chat'][i],
    title: t(`why${n}Title`),
    body: t(`why${n}Body`),
  }))
  const items = block.items?.length ? block.items : defaults

  return (
    <BlockSection background={block.background} eyebrow={block.eyebrow} heading={block.heading || t('whyTitle')} subheading={block.subheading}>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => (
          <li key={item.id} style={stagger(i)} className="reveal card card-hover p-7">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sea-500 to-primary-600 text-white shadow-lg shadow-sea-500/30">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={icons[item.icon ?? 'star'] ?? icons.star} />
              </svg>
            </span>
            <p className="mt-5 font-display text-lg font-bold text-ink">{item.title}</p>
            {item.body && <p className="mt-2 text-sm text-ink-muted">{item.body}</p>}
          </li>
        ))}
      </ul>
    </BlockSection>
  )
}
