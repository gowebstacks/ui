'use client'

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from 'react'
import { MoreVertical } from 'lucide-react'

export type ActionMenuItem = {
  label: string
  onClick: (event: ReactMouseEvent<HTMLButtonElement>) => void
  destructive?: boolean
}

export function ActionMenu({
  ariaLabel,
  items,
  compact,
  className,
}: {
  ariaLabel: string
  items: ActionMenuItem[]
  compact?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const menu = ref.current?.querySelector<HTMLElement>('[role="menu"]')
    const first = menu?.querySelector<HTMLButtonElement>('[role="menuitem"]')
    first?.focus()
    const handleClick = (event: MouseEvent) => {
      const target = event.target
      if (target instanceof Element && ref.current?.contains(target)) return
      setOpen(false)
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])
    const index = items.indexOf(document.activeElement as HTMLButtonElement)
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      event.stopPropagation()
      const next = event.key === 'ArrowDown' ? index + 1 : index - 1
      const item = items[(next + items.length) % items.length]
      item?.focus()
    }
  }

  return (
    <div
      ref={ref}
      className={`origin-action-menu${className ? ` ${className}` : ''}`}
      onMouseDown={(event) => event.stopPropagation()}
      onKeyDown={onMenuKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        className="origin-icon-action"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <MoreVertical size={compact ? 11 : 13} strokeWidth={1.75} />
      </button>
      {open ? (
        <div className="origin-action-menu-items" role="menu" aria-label={ariaLabel}>
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className={item.destructive ? 'is-destructive' : undefined}
              onClick={(event) => {
                setOpen(false)
                item.onClick(event)
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
