'use client'

import type { FormEvent, ReactNode } from 'react'
import * as RadixSelect from '@radix-ui/react-select'
import { Check, ChevronDown, Eye, EyeOff, Search } from 'lucide-react'
import { memo, useMemo, useState } from 'react'

import { useOriginPortalContainer } from './use-portal-container'

export function Form({ onSubmit, children }: { onSubmit: (event: FormEvent) => void; children: ReactNode }) {
  return <form className="origin-form" onSubmit={onSubmit}>{children}</form>
}

export function Input({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  autoComplete,
  inputMode,
  required = false,
  minLength,
  reveal = false,
  error,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: 'text' | 'email' | 'url' | 'password'
  autoComplete?: string
  inputMode?: 'text' | 'url' | 'email'
  required?: boolean
  minLength?: number
  /** Password-only: renders a show/hide eye toggle inside the input. */
  reveal?: boolean
  error?: string
}) {
  const [revealed, setRevealed] = useState(false)
  const effectiveType = type === 'password' && reveal && revealed ? 'text' : type
  const showReveal = type === 'password' && reveal
  return (
    <label className="origin-field" htmlFor={id}>
      <span className="origin-label">{label}</span>
      <span className={showReveal ? 'origin-input-wrap' : undefined}>
        <input
          id={id}
          className={`origin-input${error ? ' is-error' : ''}`}
          value={value}
          type={effectiveType}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          required={required}
          minLength={minLength}
          onChange={(event) => onChange(event.target.value)}
        />
        {showReveal ? (
          <button
            type="button"
            className="origin-input-reveal"
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
            onClick={() => setRevealed((v) => !v)}
          >
            {revealed ? <EyeOff size={14} strokeWidth={1.75} aria-hidden /> : <Eye size={14} strokeWidth={1.75} aria-hidden />}
          </button>
        ) : null}
      </span>
      {error ? <span className="origin-error" role="alert">{error}</span> : null}
    </label>
  )
}

export function Select({
  id,
  label,
  labelHidden,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string
  label: string
  labelHidden?: boolean
  value: string
  onChange: (value: string) => void
  options: { id: string; label: string; icon?: string }[]
  placeholder?: string
}) {
  const selected = options.find((option) => option.id === value)
  const portalContainer = useOriginPortalContainer()
  return (
    <div className="origin-field">
      <label className={`origin-label${labelHidden ? ' origin-sr-only' : ''}`} htmlFor={id}>{label}</label>
      <RadixSelect.Root key={value ? 'has-value' : 'empty'} value={value || undefined} onValueChange={onChange}>
        <RadixSelect.Trigger id={id} className="origin-dropdown-trigger" aria-label={label}>
          <span className="origin-dropdown-value">
            {selected?.icon ? <img className="origin-dropdown-icon" src={selected.icon} alt="" width={16} height={16} /> : null}
            <RadixSelect.Value placeholder={placeholder} />
          </span>
          <RadixSelect.Icon className="origin-dropdown-chevron">
            <ChevronDown size={16} strokeWidth={1.75} />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal container={portalContainer}>
          <RadixSelect.Content
            className="origin-dropdown-content"
            position="popper"
            sideOffset={4}
          >
            <RadixSelect.Viewport className="origin-dropdown-viewport">
              {options.map((option) => (
                <RadixSelect.Item key={option.id} value={option.id} className="origin-dropdown-item">
                  <span className="origin-dropdown-value">
                    {option.icon ? <img className="origin-dropdown-icon" src={option.icon} alt="" width={16} height={16} /> : <span className="origin-dropdown-icon is-empty" aria-hidden />}
                    <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                  </span>
                  <RadixSelect.ItemIndicator className="origin-dropdown-indicator">
                    <Check size={14} strokeWidth={2} />
                  </RadixSelect.ItemIndicator>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
    </div>
  )
}

export type CellSelectOption = { id: string; label: string; tone?: CellSelectTone }
export type CellSelectTone = 'amber' | 'blue' | 'green' | 'red' | 'purple' | 'neutral'

/** Table-cell variant of Select — no label wrapper, same Radix styling. Accepts
 * a searchable flag that renders a search input over a filtered list, and an
 * optional tone per option that renders the label as a colored pill. */
export const CellSelect = memo(function CellSelect({
  value,
  onChange,
  options,
  ariaLabel,
  searchable = false,
}: {
  value: string
  onChange: (value: string) => void
  options: CellSelectOption[]
  ariaLabel: string
  searchable?: boolean
}) {
  const [query, setQuery] = useState('')
  const selected = useMemo(() => options.find((option) => option.id === value), [options, value])
  const filtered = useMemo(() => {
    if (!searchable) return options
    const trimmed = query.trim().toLowerCase()
    if (trimmed.length === 0) return options
    return options.filter((option) => option.label.toLowerCase().includes(trimmed))
  }, [options, query, searchable])
  const portalContainer = useOriginPortalContainer()
  return (
    <RadixSelect.Root
      value={value || undefined}
      onValueChange={onChange}
      onOpenChange={(open) => {
        if (!open) setQuery('')
      }}
    >
      <RadixSelect.Trigger className="origin-dropdown-trigger is-cell" aria-label={ariaLabel}>
        <span className="origin-dropdown-value">
          <RadixSelect.Value>
            {selected?.tone ? (
              <span className={`origin-pill-option is-${selected.tone}`}>{selected.label}</span>
            ) : (
              selected?.label ?? ''
            )}
          </RadixSelect.Value>
        </span>
        <RadixSelect.Icon className="origin-dropdown-chevron">
          <ChevronDown size={14} strokeWidth={1.75} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal container={portalContainer}>
        <RadixSelect.Content className="origin-dropdown-content" position="popper" sideOffset={4}>
          {searchable ? (
            <div className="origin-dropdown-search" onKeyDown={(event) => event.stopPropagation()}>
              <Search size={14} strokeWidth={1.75} aria-hidden />
              <input
                className="origin-dropdown-search-input"
                placeholder="Search..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoFocus
              />
            </div>
          ) : null}
          <RadixSelect.Viewport className="origin-dropdown-viewport">
            {filtered.map((option) => (
              <RadixSelect.Item key={option.id} value={option.id} className="origin-dropdown-item">
                <span className="origin-dropdown-value">
                  {option.tone ? (
                    <span className={`origin-pill-option is-${option.tone}`}>
                      <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                    </span>
                  ) : (
                    <>
                      <span className="origin-dropdown-icon is-empty" aria-hidden />
                      <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                    </>
                  )}
                </span>
                <RadixSelect.ItemIndicator className="origin-dropdown-indicator">
                  <Check size={14} strokeWidth={2} />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
            {filtered.length === 0 ? (
              <div className="origin-dropdown-empty">No matches.</div>
            ) : null}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  )
})

export function Checkbox({
  id,
  checked,
  onChange,
  label,
}: {
  id: string
  checked: boolean
  onChange: () => void
  label?: string
}) {
  const input = <input id={id} className="origin-check-input" type="checkbox" checked={checked} onChange={onChange} />
  if (!label) return input
  return (
    <label className="origin-check" htmlFor={id}>
      {input}
      <span>{label}</span>
    </label>
  )
}
