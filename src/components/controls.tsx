'use client'

import type { ReactNode } from 'react'

import { AppLink, type LinkComponent } from './link'

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { id: T; label: string; icon?: ReactNode }[]
  onChange: (id: T) => void
}) {
  return (
    <div className="origin-segment" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          aria-label={option.icon ? option.label : undefined}
          className={option.icon ? 'is-icon' : undefined}
          onClick={() => onChange(option.id)}
        >
          {option.icon ?? option.label}
        </button>
      ))}
    </div>
  )
}

export function Tabs({
  label,
  items,
  current,
  onSelect,
  linkComponent,
}: {
  label: string
  current: string
  onSelect?: (id: string) => void
  items: { id: string; label: string; href: string; progress?: { done: number; total: number } }[]
  linkComponent?: LinkComponent
}) {
  return (
    <nav className="origin-tabs" aria-label={label}>
      {items.map((item) => {
        const progress = item.progress
        const percent = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : null
        return (
          <AppLink
            key={item.id}
            href={item.href}
            aria-current={current === item.id ? 'true' : undefined}
            onClick={() => onSelect?.(item.id)}
            linkComponent={linkComponent}
          >
            {percent != null ? (
              <span
                className={`origin-tabs-ring${percent === 100 ? ' is-complete' : ''}`}
                style={{ ['--p' as string]: percent }}
                aria-label={progress ? `${progress.done} of ${progress.total} complete` : undefined}
              />
            ) : (
              <span className="origin-tabs-ring is-empty" aria-hidden />
            )}
            <span>{item.label}</span>
          </AppLink>
        )
      })}
    </nav>
  )
}
