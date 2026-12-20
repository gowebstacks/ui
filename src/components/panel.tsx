import type { ReactNode } from 'react'

export function Panel({
  id,
  title,
  description,
  trailing,
  action,
  align,
  children,
}: {
  id?: string
  title?: string
  description?: string
  trailing?: ReactNode
  action?: ReactNode
  align?: 'center'
  children?: ReactNode
}) {
  const card = (
    <section id={id} className={`origin-panel${align === 'center' ? ' is-center' : ''}`}>
      {title || trailing ? (
        <div className="origin-panel-head">
          {title ? <h2 className="origin-panel-title">{title}</h2> : <span />}
          {trailing}
        </div>
      ) : null}
      {description || action || children ? (
        <div className="origin-panel-body">
          {description ? <p className="origin-panel-copy">{description}</p> : null}
          {children}
          {action ? <div className="origin-actions">{action}</div> : null}
        </div>
      ) : null}
    </section>
  )
  return card
}

export function Split({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="origin-split">
      <aside className="origin-panel">{aside}</aside>
      <div className="origin-stack">{children}</div>
    </div>
  )
}

export function Stack({ children, grouped = false }: { children: ReactNode; grouped?: boolean }) {
  return <div className={grouped ? 'origin-stack is-grouped' : 'origin-stack'}>{children}</div>
}
