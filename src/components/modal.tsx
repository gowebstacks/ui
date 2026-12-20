'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'

export function Modal({
  open,
  title,
  description,
  footnote,
  onClose,
  children,
}: {
  open: boolean
  title: string
  description?: string
  footnote?: string
  onClose: () => void
  children: ReactNode
}) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const node = panelRef.current
    node?.querySelector<HTMLElement>('input, button, textarea, select, a')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="origin-modal-backdrop origin-no-print" role="presentation" onMouseDown={onClose}>
      <div
        ref={panelRef}
        className="origin-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id={titleId}>{title}</h2>
        {description ? <p className="origin-modal-copy">{description}</p> : null}
        {children}
        {footnote ? <p className="origin-muted">{footnote}</p> : null}
      </div>
    </div>
  )
}
