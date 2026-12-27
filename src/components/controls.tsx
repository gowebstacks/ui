"use client";

import type { ReactNode } from "react";

import { AppLink, type LinkComponent } from "./link";

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string; icon?: ReactNode }[];
  onChange: (id: T) => void;
}) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-pill border border-subtle bg-surface p-0.5" role="radiogroup" aria-label={label}>
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.icon ? option.label : undefined}
            className={`h-[26px] rounded-pill border-0 px-2.5 font-sans text-sm font-normal ${option.icon ? "inline-flex w-[26px] items-center justify-center px-0" : ""} ${selected ? "bg-surface-elevated text-primary shadow-sm" : "bg-transparent text-secondary"}`}
            onClick={() => onChange(option.id)}
          >
            {option.icon ?? option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Tabs({
  label,
  items,
  current,
  onSelect,
  linkComponent,
}: {
  label: string;
  current: string;
  onSelect?: (id: string) => void;
  items: { id: string; label: string; href: string; progress?: { done: number; total: number } }[];
  linkComponent?: LinkComponent;
}) {
  return (
    <nav className="flex flex-col gap-0.5 p-1.5" aria-label={label}>
      {items.map((item) => {
        const progress = item.progress;
        const percent = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : null;
        const active = current === item.id;
        return (
          <AppLink
            key={item.id}
            className={`flex items-center justify-start gap-2.5 rounded-control px-2 py-1.5 font-sans text-[13px] font-normal no-underline ${active ? "bg-surface-elevated text-primary" : "text-secondary hover:bg-surface-elevated hover:text-primary"}`}
            href={item.href}
            aria-current={active ? "true" : undefined}
            onClick={() => onSelect?.(item.id)}
            linkComponent={linkComponent}
          >
            {percent != null ? (
              <span
                className={`relative size-3.5 shrink-0 rounded-full ${percent === 100 ? "bg-[var(--fg-primary)]" : ""}`}
                style={
                  percent === 100
                    ? undefined
                    : { background: `conic-gradient(var(--fg-primary) ${percent}%, var(--surface-sunken) 0)` }
                }
                aria-label={progress ? `${progress.done} of ${progress.total} complete` : undefined}
              >
                <span className={`absolute rounded-full bg-surface ${percent === 100 ? "inset-1" : "inset-[3px]"}`} />
              </span>
            ) : (
              <span className="size-3.5 shrink-0 rounded-full border border-dashed border-strong" aria-hidden />
            )}
            <span>{item.label}</span>
          </AppLink>
        );
      })}
    </nav>
  );
}
