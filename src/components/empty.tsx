import type { ReactNode } from 'react'

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string
  body: string
  action?: ReactNode
}) {
  return (
    <div className="origin-panel">
      <div className="origin-empty">
        <h1>{title}</h1>
        <p>{body}</p>
        {action ? <div className="origin-actions">{action}</div> : null}
      </div>
    </div>
  )
}
