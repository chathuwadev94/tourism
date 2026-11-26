'use client'

import { FieldDescription, FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'

/** Colour picker + hex input for the Design tab (Payload has no built-in colour field). */
export const ColorField: TextFieldClientComponent = ({ field, path }) => {
  const { value, setValue, showError, errorMessage } = useField<string>({ path: path ?? field.name })
  const description = typeof field.admin?.description === 'string' ? field.admin.description : undefined
  const color = value || '#000000'

  return (
    <div className="field-type text" style={{ marginBottom: 18 }}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(color) ? color : '#000000'}
          onChange={(e) => setValue(e.target.value)}
          aria-label={`${typeof field.label === 'string' ? field.label : field.name} picker`}
          style={{ width: 44, height: 40, padding: 2, border: '1px solid var(--theme-border-color)', borderRadius: 8, background: '#fff', cursor: 'pointer' }}
        />
        <input
          type="text"
          value={value ?? ''}
          onChange={(e) => setValue(e.target.value)}
          placeholder="#0f8a5f"
          style={{ width: 120, height: 40, padding: '0 10px', border: '1px solid var(--theme-border-color)', borderRadius: 8, fontFamily: 'monospace' }}
        />
        <span style={{ display: 'inline-block', width: 80, height: 24, borderRadius: 999, background: color, boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / .08)' }} />
      </div>
      {showError && <p style={{ color: 'var(--theme-error-500)', fontSize: 12, marginTop: 6 }}>{errorMessage}</p>}
      {description && <FieldDescription description={description} path={path} />}
    </div>
  )
}
