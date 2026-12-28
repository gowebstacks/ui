"use client";

import type { FormEvent, ReactNode } from "react";
import * as RadixSelect from "@radix-ui/react-select";
import { Check, ChevronDown, Eye, EyeOff, Search } from "lucide-react";
import { memo, useMemo, useState } from "react";

import { useOriginPortalContainer } from "./use-portal-container";
import { fieldInput, fieldLabel, fieldSelect } from "./ui-classes";

export function Form({ onSubmit, children }: { onSubmit: (event: FormEvent) => void; children: ReactNode }) {
  return (
    <form className="flex flex-col gap-2.5" onSubmit={onSubmit}>
      {children}
    </form>
  );
}

export function Input({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  inputMode,
  required = false,
  minLength,
  reveal = false,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "email" | "url" | "password";
  autoComplete?: string;
  inputMode?: "text" | "url" | "email";
  required?: boolean;
  minLength?: number;
  reveal?: boolean;
  error?: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const effectiveType = type === "password" && reveal && revealed ? "text" : type;
  const showReveal = type === "password" && reveal;
  return (
    <label className="flex flex-col gap-1.5" htmlFor={id}>
      <span className={fieldLabel}>{label}</span>
      <span className={showReveal ? "relative block w-full" : undefined}>
        <input
          id={id}
          className={`${fieldInput}${error ? " border-error focus:border-error" : ""}${showReveal ? " pr-9" : ""}`}
          value={value}
          type={effectiveType}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          required={required}
          minLength={minLength}
          onChange={(event) => onChange(event.target.value)}
        />
        {showReveal ? (
          <button
            type="button"
            className="absolute top-1/2 right-1.5 inline-flex size-[26px] -translate-y-1/2 items-center justify-center rounded-control border-0 bg-transparent text-muted hover:bg-surface-elevated hover:text-primary focus:outline-none"
            aria-label={revealed ? "Hide password" : "Show password"}
            aria-pressed={revealed}
            onClick={() => setRevealed((v) => !v)}
          >
            {revealed ? <EyeOff size={14} strokeWidth={1.75} aria-hidden /> : <Eye size={14} strokeWidth={1.75} aria-hidden />}
          </button>
        ) : null}
      </span>
      {error ? (
        <span className="m-0 font-sans text-xs font-normal text-error" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}

export function Select({
  id,
  label,
  labelHidden,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string;
  label: string;
  labelHidden?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string; icon?: string }[];
  placeholder?: string;
}) {
  const selected = options.find((option) => option.id === value);
  const portalContainer = useOriginPortalContainer();
  return (
    <div className="flex flex-col gap-1.5">
      <label className={`${fieldLabel}${labelHidden ? " sr-only" : ""}`} htmlFor={id}>
        {label}
      </label>
      <RadixSelect.Root key={value ? "has-value" : "empty"} value={value || undefined} onValueChange={onChange}>
        <RadixSelect.Trigger id={id} className={fieldSelect} aria-label={label}>
          <span className="inline-flex min-w-0 items-center gap-2">
            {selected?.icon ? <img className="size-4 object-contain" src={selected.icon} alt="" width={16} height={16} /> : null}
            <RadixSelect.Value placeholder={placeholder} />
          </span>
          <RadixSelect.Icon className="inline-flex text-muted">
            <ChevronDown size={16} strokeWidth={1.75} />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal container={portalContainer}>
          <RadixSelect.Content
            className="z-[60] min-w-[var(--radix-select-trigger-width)] max-h-[var(--radix-select-content-available-height)] overflow-hidden rounded-card border border-subtle bg-surface-elevated p-1 font-sans text-sm font-normal text-primary shadow-popover [animation:ui-dropdown-in_120ms_ease]"
            position="popper"
            sideOffset={4}
          >
            <RadixSelect.Viewport className="p-0.5">
              {options.map((option) => (
                <RadixSelect.Item
                  key={option.id}
                  value={option.id}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-control px-2.5 py-1.5 text-sm text-primary outline-none select-none data-[highlighted]:bg-surface-sunken"
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    {option.icon ? (
                      <img className="size-4 object-contain" src={option.icon} alt="" width={16} height={16} />
                    ) : (
                      <span className="size-4" aria-hidden />
                    )}
                    <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                  </span>
                  <RadixSelect.ItemIndicator className="inline-flex text-primary">
                    <Check size={14} strokeWidth={2} />
                  </RadixSelect.ItemIndicator>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
    </div>
  );
}

export type CellSelectOption = { id: string; label: string; tone?: CellSelectTone };
export type CellSelectTone = "amber" | "blue" | "green" | "red" | "violet" | "purple" | "neutral";

const CELL_TONE: Record<CellSelectTone, string> = {
  amber: "border-amber-400 bg-amber-100 text-amber-1000",
  blue: "border-blue-400 bg-blue-100 text-blue-1000",
  green: "border-green-400 bg-green-100 text-green-1000",
  red: "border-red-400 bg-red-100 text-red-1000",
  violet: "border-violet-400 bg-violet-100 text-violet-1000",
  purple: "border-violet-400 bg-violet-100 text-violet-1000",
  neutral: "border-gray-400 bg-gray-100 text-gray-1000",
};

export const CellSelect = memo(function CellSelect({
  value,
  onChange,
  options,
  ariaLabel,
  searchable = false,
}: {
  value: string;
  onChange: (value: string) => void;
  options: CellSelectOption[];
  ariaLabel: string;
  searchable?: boolean;
}) {
  const [query, setQuery] = useState("");
  const selected = useMemo(() => options.find((option) => option.id === value), [options, value]);
  const filtered = useMemo(() => {
    if (!searchable) return options;
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length === 0) return options;
    return options.filter((option) => option.label.toLowerCase().includes(trimmed));
  }, [options, query, searchable]);
  const portalContainer = useOriginPortalContainer();
  return (
    <RadixSelect.Root
      value={value || undefined}
      onValueChange={onChange}
      onOpenChange={(open) => {
        if (!open) setQuery("");
      }}
    >
      <RadixSelect.Trigger
        className="inline-flex h-auto w-full min-w-0 items-center justify-between gap-2 rounded-control border border-transparent bg-transparent px-1.5 py-1 text-left font-sans text-sm font-normal text-primary hover:border-subtle focus:outline-none focus:border-focus data-[state=open]:border-focus data-[state=open]:bg-surface"
        aria-label={ariaLabel}
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <RadixSelect.Value>
            {selected?.tone ? (
              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-normal ${CELL_TONE[selected.tone]}`}>
                {selected.label}
              </span>
            ) : (
              (selected?.label ?? "")
            )}
          </RadixSelect.Value>
        </span>
        <RadixSelect.Icon className="inline-flex text-muted">
          <ChevronDown size={14} strokeWidth={1.75} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal container={portalContainer}>
        <RadixSelect.Content
          className="z-[60] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-card border border-subtle bg-surface-elevated p-1 font-sans text-sm font-normal text-primary shadow-popover [animation:ui-dropdown-in_120ms_ease]"
          position="popper"
          sideOffset={4}
        >
          {searchable ? (
            <div className="flex items-center gap-2 border-b border-subtle px-2.5 py-1.5 text-muted" onKeyDown={(event) => event.stopPropagation()}>
              <Search size={14} strokeWidth={1.75} aria-hidden />
              <input
                className="min-w-0 flex-1 border-0 bg-transparent font-sans text-sm text-primary outline-none focus:outline-none"
                placeholder="Search..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoFocus
              />
            </div>
          ) : null}
          <RadixSelect.Viewport className="p-0.5">
            {filtered.map((option) => (
              <RadixSelect.Item
                key={option.id}
                value={option.id}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-control px-2.5 py-1.5 text-sm text-primary outline-none select-none data-[highlighted]:bg-surface-sunken"
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  {option.tone ? (
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-normal ${CELL_TONE[option.tone]}`}>
                      <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                    </span>
                  ) : (
                    <>
                      <span className="size-4" aria-hidden />
                      <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                    </>
                  )}
                </span>
                <RadixSelect.ItemIndicator className="inline-flex text-primary">
                  <Check size={14} strokeWidth={2} />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
            {filtered.length === 0 ? <div className="px-3 py-2.5 text-center text-sm text-muted">No matches.</div> : null}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
});

export function Checkbox({
  id,
  checked,
  onChange,
  label,
}: {
  id: string;
  checked: boolean;
  onChange: () => void;
  label?: string;
}) {
  const input = (
    <input
      id={id}
      className="mt-0.5 size-3.5 shrink-0 accent-[var(--action-secondary)] focus:outline-none"
      type="checkbox"
      checked={checked}
      onChange={onChange}
    />
  );
  if (!label) return input;
  return (
    <label className="inline-flex items-start gap-2 font-sans text-sm font-normal text-primary" htmlFor={id}>
      {input}
      <span>{label}</span>
    </label>
  );
}
