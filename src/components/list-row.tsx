import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { TextLink } from "./button";
import { Stat } from "./stat";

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
  id: string;
  title: string;
  note?: string;
  guidance?: string;
  checked: boolean;
  onCheck: () => void;
  status?: ReactNode;
  expanded?: boolean;
  onToggle?: () => void;
  detail?: { summary?: string; facts?: { label: string; value: string }[]; links?: string[] };
  children?: ReactNode;
}) {
  return (
    <article className={`rounded-card border bg-surface transition-colors ${checked ? "border-focus bg-accent-subtle" : "border-subtle hover:bg-surface-elevated"}`}>
      <label className="flex cursor-pointer items-center gap-4 px-4 py-3.5 select-none" htmlFor={id}>
        <div className="min-w-0 flex-1">
          <span className={`block font-sans text-sm font-normal ${checked ? "text-accent" : "text-primary"}`}>{title}</span>
          {note ? <p className={`mt-0.5 mb-0 font-sans text-sm font-normal ${checked ? "text-accent" : "text-secondary"}`}>{note}</p> : null}
          {guidance ? <p className={`mt-0.5 mb-0 font-sans text-sm font-normal ${checked ? "text-accent" : "text-secondary"}`}>{guidance}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          {status}
          <span
            className={`inline-flex size-4 items-center justify-center rounded border ${checked ? "border-focus bg-action-secondary text-on-dark" : "border-strong bg-surface text-transparent"}`}
            aria-hidden
          >
            <Check size={12} strokeWidth={2.5} />
          </span>
          <input id={id} className="sr-only" type="checkbox" checked={checked} onChange={onCheck} />
        </div>
      </label>
      {children ? <div className="flex flex-col gap-1.5 border-t border-dashed border-subtle px-4 pt-3 pb-3.5">{children}</div> : null}
      {onToggle ? (
        <div className="flex items-center justify-end gap-2 px-4 pb-3">
          <button
            className="inline-flex h-7 items-center justify-center rounded-pill border-0 bg-transparent px-3 font-sans text-sm font-normal text-secondary hover:bg-surface-elevated hover:text-primary"
            type="button"
            aria-expanded={expanded}
            onClick={onToggle}
          >
            {expanded ? "Hide" : "Details"}
          </button>
        </div>
      ) : null}
      {expanded && detail ? (
        <div className="px-4 pb-3.5 font-sans text-sm font-normal text-secondary">
          {detail.summary ? <p className="m-0 text-secondary">{detail.summary}</p> : null}
          {detail.facts && detail.facts.length > 0 ? <Stat items={detail.facts} /> : null}
          {detail.links?.map((href) => (
            <TextLink key={href} href={href}>
              {href}
            </TextLink>
          ))}
        </div>
      ) : null}
    </article>
  );
}
