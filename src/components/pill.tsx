import type { ReactNode } from "react";

export type PillTone = "neutral" | "info" | "brand" | "success" | "warning" | "danger";

const TONE: Record<PillTone, string> = {
  neutral: "border-strong text-secondary",
  info: "border-focus/50 bg-accent-subtle text-accent",
  brand: "border-focus/50 bg-accent-subtle text-accent",
  success: "border-success/50 bg-success-subtle text-success",
  warning: "border-warning/50 bg-warning-subtle text-warning",
  danger: "border-error/50 bg-error-subtle text-error",
};

export function Pill({ tone = "neutral", children }: { tone?: PillTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center justify-center gap-1 rounded-pill border px-2 py-0.5 font-sans text-xs font-normal leading-none whitespace-nowrap ${TONE[tone]}`}
    >
      {children}
    </span>
  );
}

export function StatusTag({ tone = "neutral", children }: { tone?: PillTone; children: ReactNode }) {
  return <Pill tone={tone}>{children}</Pill>;
}
