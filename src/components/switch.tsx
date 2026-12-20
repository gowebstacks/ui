'use client'

import * as RadixSwitch from '@radix-ui/react-switch'

export function Switch({
  checked,
  onCheckedChange,
  label,
  id,
}: {
  checked: boolean
  onCheckedChange: (next: boolean) => void
  label: string
  id?: string
}) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-')
  return (
    <span className="origin-switch-wrap">
      <RadixSwitch.Root
        id={inputId}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="origin-switch"
      >
        <RadixSwitch.Thumb className="origin-switch-thumb" />
      </RadixSwitch.Root>
      <label htmlFor={inputId} className="origin-switch-label">
        {label}
      </label>
    </span>
  )
}
