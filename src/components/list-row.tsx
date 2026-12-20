import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

import { TextLink } from './button'
import { Stat } from './stat'

export function ListRow({
  id,
  title,
  note,
  guidance,
  checked,
  onCheck,
  status,
  expanded = false,
  onToggle,
  detail,
  children,
}: {
  id: string
  title: string
  note?: string
  guidance?: string
  checked: boolean
  onCheck: () => void
  status?: ReactNode
  expanded?: boolean
  onToggle?: () => void
  detail?: { summary?: string; facts?: { label: string; value: string }[]; links?: string[] }
  children?: ReactNode
}) {
  return (
    <article className={`origin-choice${checked ? ' is-checked' : ''}`}>
      <label className="origin-choice-main" htmlFor={id}>
        <div className="origin-choice-copy">
          <span className="origin-choice-title">{title}</span>
          {note ? <p className="origin-choice-note">{note}</p> : null}
          {guidance ? <p className="origin-choice-note">{guidance}</p> : null}
        </div>
        <div className="origin-choice-side">
          {status}
          <span className="origin-choice-box" aria-hidden>
            <Check size={12} strokeWidth={2.5} />
          </span>
          <input
            id={id}
            className="origin-choice-input"
            type="checkbox"
            checked={checked}
            onChange={onCheck}
          />
        </div>
      </label>
      {children ? <div className="origin-choice-children">{children}</div> : null}
      {onToggle ? (
        <div className="origin-choice-foot">
          <button className="origin-btn is-ghost is-sm" type="button" aria-expanded={expanded} onClick={onToggle}>
            {expanded ? 'Hide' : 'Details'}
          </button>
        </div>
      ) : null}
      {expanded && detail ? (
        <div className="origin-choice-detail">
          {detail.summary ? <p className="origin-muted">{detail.summary}</p> : null}
          {detail.facts && detail.facts.length > 0 ? <Stat items={detail.facts} /> : null}
          {detail.links?.map((href) => <TextLink key={href} href={href}>{href}</TextLink>)}
        </div>
      ) : null}
    </article>
  )
}
