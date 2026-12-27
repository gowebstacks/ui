"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { AppLink, type LinkComponent } from "./link";
import { Tooltip } from "./tooltip";
import { btnBase, btnSizeMd, btnSizeSm } from "./ui-classes";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "success" | "warning" | "danger";
export type ButtonSize = "sm" | "md";

type Variant = ButtonVariant;
type Size = ButtonSize;

const VARIANT_CLASS: Record<Variant, string> = {
  primary: "bg-action-primary text-inverse hover:bg-action-primary-hover",
  secondary: "bg-action-secondary text-on-dark hover:bg-action-secondary-hover",
  ghost: "bg-transparent text-secondary hover:bg-surface-elevated hover:text-primary",
  success: "bg-green-700 text-on-dark hover:bg-green-800",
  warning: "bg-amber-700 text-on-light hover:bg-amber-800",
  danger: "bg-red-700 text-on-dark hover:bg-red-800",
};

function buttonClass(variant: Variant, size: Size, fullWidth: boolean): string {
  return `${btnBase} ${size === "sm" ? btnSizeSm : btnSizeMd} ${VARIANT_CLASS[variant]} ${fullWidth ? "w-full" : ""}`;
}

export function Button({
  label,
  variant = "secondary",
  size = "md",
  type = "button",
  href,
  onClick,
  disabled = false,
  fullWidth = false,
  leadingIcon,
  linkComponent,
}: {
  label: string;
  variant?: Variant;
  size?: Size;
  type?: "button" | "submit";
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  linkComponent?: LinkComponent;
}) {
  const className = buttonClass(variant, size, fullWidth);
  const content = leadingIcon ? (
    <>
      <span className="inline-flex items-center justify-center" aria-hidden>
        {leadingIcon}
      </span>
      <span>{label}</span>
    </>
  ) : (
    label
  );
  if (href) {
    return (
      <AppLink className={className} href={href} linkComponent={linkComponent}>
        {content}
      </AppLink>
    );
  }
  return (
    <button className={className} type={type} onClick={onClick} disabled={disabled}>
      {content}
    </button>
  );
}

export type SplitMenuItem = { id: string; label: string; onSelect: () => void; disabled?: boolean };

export function SplitButton({
  label,
  onClick,
  menu,
  variant = "primary",
  size = "sm",
  disabled = false,
  menuLabel = "More actions",
}: {
  label: string;
  onClick: () => void;
  menu: SplitMenuItem[];
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  menuLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!containerRef.current) return;
      if (containerRef.current.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const fill =
    variant === "primary"
      ? "bg-action-primary text-inverse hover:bg-action-primary-hover"
      : variant === "secondary"
        ? "bg-action-secondary text-on-dark hover:bg-action-secondary-hover"
        : VARIANT_CLASS[variant];
  const height = size === "sm" ? "h-7 text-sm" : "h-9 text-sm";

  return (
    <div className="relative inline-flex items-stretch" ref={containerRef}>
      <button
        type="button"
        className={`${btnBase} ${height} rounded-r-none px-3 ${fill}`}
        onClick={onClick}
        disabled={disabled}
      >
        {label}
      </button>
      <span className="w-px self-stretch bg-inverse/20" aria-hidden />
      <button
        type="button"
        className={`${btnBase} ${height} rounded-l-none px-2 ${fill}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={menuLabel}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <ChevronDown size={14} strokeWidth={1.75} aria-hidden />
      </button>
      {open ? (
        <div
          className="absolute top-[calc(100%+6px)] right-0 z-40 flex min-w-[180px] flex-col gap-0.5 rounded-card border border-subtle bg-surface-elevated p-1.5 shadow-popover"
          role="menu"
        >
          {menu.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className="rounded-control border-0 bg-transparent px-2.5 py-1.5 text-left font-sans text-sm font-normal text-primary hover:bg-surface-sunken disabled:cursor-not-allowed disabled:text-muted"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function IconButton({
  label,
  href,
  active = false,
  external = false,
  tooltipSide = "top",
  children,
  linkComponent,
}: {
  label: string;
  href: string;
  active?: boolean;
  external?: boolean;
  tooltipSide?: "top" | "right" | "bottom" | "left";
  children: ReactNode;
  linkComponent?: LinkComponent;
}) {
  const className = `grid size-8 place-items-center rounded-control border-0 bg-transparent text-muted hover:bg-surface-elevated hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${active ? "bg-surface-elevated text-primary" : ""}`;
  const icon = external ? (
    <a className={className} href={href} target="_blank" rel="noreferrer" aria-label={label}>
      {children}
    </a>
  ) : (
    <AppLink
      className={className}
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      linkComponent={linkComponent}
    >
      {children}
    </AppLink>
  );
  return (
    <Tooltip label={label} side={tooltipSide}>
      {icon}
    </Tooltip>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="font-sans text-sm font-normal text-accent no-underline hover:underline" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}
