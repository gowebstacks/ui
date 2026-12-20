import type { ReactNode } from 'react'

export type PillTone = 'neutral' | 'info' | 'brand' | 'success' | 'warning' | 'danger'

export function Pill({ tone = 'neutral', children }: { tone?: PillTone; children: ReactNode }) {
  return <span className={`origin-pill is-${tone}`}>{children}</span>
}

export function StatusTag({ tone = 'neutral', children }: { tone?: PillTone; children: ReactNode }) {
  return <Pill tone={tone}>{children}</Pill>
}
