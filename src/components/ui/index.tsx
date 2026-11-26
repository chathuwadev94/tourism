import { cn } from '@/lib/utils'

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>
}

export function Section({ className, children, id }: { className?: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className={cn('py-16 sm:py-24', className)}>
      <Container>{children}</Container>
    </section>
  )
}

/**
 * Renders "Top *destinations*" with the starred word(s) in the accent colour
 * (editors use this in CMS headings).
 */
export function Highlight({ text }: { text: string }) {
  const parts = text.split(/\*(.+?)\*/g)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="highlight">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

export const plainText = (text: string) => text.replace(/\*(.+?)\*/g, '$1')

export function SectionHeading({
  title,
  subtitle,
  eyebrow,
  as: Tag = 'h2',
  action,
  align = 'left',
  className,
}: {
  title: string
  subtitle?: string | null
  eyebrow?: string | null
  as?: 'h1' | 'h2'
  action?: React.ReactNode
  align?: 'left' | 'center'
  className?: string
}) {
  const center = align === 'center'
  return (
    <div className={cn('reveal mb-10 flex flex-wrap items-end gap-6', center ? 'justify-center text-center' : 'justify-between', className)}>
      <div className={cn('max-w-2xl', center && 'mx-auto')}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <Tag className="font-display text-3xl font-bold leading-[1.1] text-ink sm:text-[2.75rem]">
          <Highlight text={title} />
        </Tag>
        {subtitle && <p className="mt-3 text-lg text-ink-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function ArrowIcon({ className, direction = 'up-right' }: { className?: string; direction?: 'up-right' | 'right' | 'down' }) {
  const d = { 'up-right': 'M7 17L17 7M9 7h8v8', right: 'M5 12h14M13 6l6 6-6 6', down: 'M12 5v14M6 13l6 6 6-6' }[direction]
  return (
    <svg viewBox="0 0 24 24" className={cn('size-4', className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  )
}

export function PinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('size-4', className)} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M12 21s-7-6.1-7-11.5A7 7 0 0119 9.5C19 14.9 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
}

export function RatingStars({ rating, label, className }: { rating: number; label: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 20 20" aria-hidden className={cn('size-4', n <= Math.round(rating) ? 'fill-amber-400' : 'fill-stone-300')}>
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
        </svg>
      ))}
    </span>
  )
}

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-stone-800 shadow-sm backdrop-blur', className)}>
      {children}
    </span>
  )
}
