import type { ReactNode } from "react";

export type PillTone =
  | "neutral"
  | "blue"
  | "green"
  | "amber"
  | "red"
  | "violet"
  | "info"
  | "brand"
  | "success"
  | "warning"
  | "danger";

const TONE: Record<PillTone, string> = {
  neutral: "border-gray-400 bg-gray-100 text-gray-1000",
  blue: "border-blue-400 bg-blue-100 text-blue-1000",
  green: "border-green-400 bg-green-100 text-green-1000",
  amber: "border-amber-400 bg-amber-100 text-amber-1000",
  red: "border-red-400 bg-red-100 text-red-1000",
  violet: "border-violet-400 bg-violet-100 text-violet-1000",
  info: "border-blue-400 bg-blue-100 text-blue-1000",
  brand: "border-blue-400 bg-blue-100 text-blue-1000",
  success: "border-green-400 bg-green-100 text-green-1000",
  warning: "border-amber-400 bg-amber-100 text-amber-1000",
  danger: "border-red-400 bg-red-100 text-red-1000",
};

export function Pill({ tone = "neutral", children }: { tone?: PillTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center justify-center gap-1 rounded-full border px-2 py-0.5 font-sans text-xs font-normal leading-none whitespace-nowrap ${TONE[tone]}`}
    >
      {children}
    </span>
  );
}

export function StatusTag({ tone = "neutral", children }: { tone?: PillTone; children: ReactNode }) {
  return <Pill tone={tone}>{children}</Pill>;
}
