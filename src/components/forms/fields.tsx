'use client'

import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

/** Hidden anti-spam fields (honeypot + render timestamp). Rendered in every public form. */
export function SpamGuard() {
  const ref = useRef<HTMLInputElement>(null)
  // Set after hydration (a server-rendered timestamp would be cached with the page)
  useEffect(() => {
    if (ref.current) ref.current.value = String(Date.now())
  }, [])
  return (
    <>
      <input ref={ref} type="hidden" name="_t" defaultValue="" />
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
    </>
  )
}

type FieldProps = {
  label: string
  name: string
  error?: boolean
  optionalLabel?: string
  className?: string
  children?: React.ReactNode
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name' | 'children'>

export function Field({ label, name, error, optionalLabel, className, children, required, ...input }: FieldProps) {
  const id = `f-${name}`
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink-soft">
        {label}
        {!required && optionalLabel && <span className="font-normal text-stone-400"> ({optionalLabel})</span>}
      </label>
      {children ?? (
        <input id={id} name={name} required={required} aria-invalid={error || undefined} className="input" {...input} />
      )}
    </div>
  )
}

export function FormStatus({ tone, title, body }: { tone: 'success' | 'error'; title?: string; body: string }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-xl p-4 text-sm',
        tone === 'success' ? 'bg-primary-50 text-primary-900' : 'bg-red-50 text-red-800',
      )}
    >
      {title && <p className="font-semibold">{title}</p>}
      <p>{body}</p>
    </div>
  )
}
