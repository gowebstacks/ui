"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { AppLink, type LinkComponent } from "./link";
import { Tooltip } from "./tooltip";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "success" | "warning" | "danger";
export type ButtonSize = "sm" | "md";

type Variant = ButtonVariant;
type Size = ButtonSize;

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
  const className = `origin-btn is-${variant} ${size === "sm" ? "is-sm" : ""} ${fullWidth ? "is-full" : ""}`;
  const content = leadingIcon ? (
    <>
      <span className="origin-btn-icon" aria-hidden>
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

/** Geist-style split button — primary action on the left, dropdown menu on the right. */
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

  const className = `origin-split-btn is-${variant} ${size === "sm" ? "is-sm" : ""}`;

  return (
    <div className={className} ref={containerRef}>
      <button
        type="button"
        className="origin-split-btn-primary"
        onClick={onClick}
        disabled={disabled}
      >
        {label}
      </button>
      <span className="origin-split-btn-sep" aria-hidden />
      <button
        type="button"
        className="origin-split-btn-chevron"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={menuLabel}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <ChevronDown size={14} strokeWidth={1.75} aria-hidden />
      </button>
      {open ? (
        <div className="origin-split-btn-menu" role="menu">
          {menu.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className="origin-split-btn-menu-item"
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
  const className = "origin-icon-btn";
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
    <a className="origin-link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}
