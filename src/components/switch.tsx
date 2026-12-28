"use client";

import * as RadixSwitch from "@radix-ui/react-switch";

export function Switch({
  checked,
  onCheckedChange,
  label,
  id,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label: string;
  id?: string;
}) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <span className="inline-flex items-center gap-2">
      <RadixSwitch.Root
        id={inputId}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-default bg-surface-elevated p-0 transition-colors hover:bg-surface-sunken data-[state=checked]:border-transparent data-[state=checked]:bg-action-secondary"
      >
        <RadixSwitch.Thumb className="block size-[18px] translate-x-[3px] rounded-full bg-[var(--fg-muted)] transition-transform data-[state=checked]:translate-x-[22px] data-[state=checked]:bg-[var(--fg-on-dark)]" />
      </RadixSwitch.Root>
      <label htmlFor={inputId} className="cursor-pointer font-sans text-sm font-normal text-secondary select-none">
        {label}
      </label>
    </span>
  );
}
