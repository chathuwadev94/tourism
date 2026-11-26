import { cn } from '@/lib/utils'

import { Section, SectionHeading } from '../ui'

export type Background = 'default' | 'white' | 'tinted' | 'dark' | null | undefined

const backgrounds: Record<string, string> = {
  default: '',
  white: 'bg-white',
  // soft lagoon wash
  tinted: 'bg-gradient-to-b from-sea-50 via-surface to-primary-50',
  // deep ocean with a subtle sea glow (cards turn into frosted glass via .tone-dark)
  dark: 'tone-dark bg-deep bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklab,var(--brand-sea)_35%,transparent),transparent_60%),radial-gradient(ellipse_at_bottom_left,color-mix(in_oklab,var(--brand-primary)_30%,transparent),transparent_55%)]',
}

/** Common wrapper: background + eyebrow/heading/subheading (CMS value or translated default). */
export function BlockSection({
  background,
  eyebrow,
  heading,
  subheading,
  action,
  align,
  children,
}: {
  background?: Background
  eyebrow?: string | null
  heading?: string | null
  subheading?: string | null
  action?: React.ReactNode
  align?: 'left' | 'center'
  children: React.ReactNode
}) {
  return (
    <Section className={cn('relative overflow-hidden', backgrounds[background ?? 'default'])}>
      {heading && <SectionHeading eyebrow={eyebrow} title={heading} subtitle={subheading} action={action} align={align} />}
      {children}
    </Section>
  )
}

/** Stagger delay for cards revealed one after another. */
export const stagger = (i: number) => ({ '--reveal-delay': `${Math.min(i, 6) * 90}ms` }) as React.CSSProperties
