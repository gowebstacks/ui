"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export function Modal({
  open,
  title,
  description,
  footnote,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  footnote?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const node = panelRef.current;
    node?.querySelector<HTMLElement>("input, button, textarea, select, a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="origin-no-print fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        ref={panelRef}
        className="w-[min(400px,100%)] rounded-sheet border border-subtle bg-surface-elevated p-4 text-primary shadow-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="m-0 font-sans text-[15px] font-normal">
          {title}
        </h2>
        {description ? <p className="mt-1.5 mb-3 font-sans text-sm font-normal text-secondary">{description}</p> : null}
        {children}
        {footnote ? <p className="mt-2 mb-0 font-sans text-sm font-normal text-muted">{footnote}</p> : null}
      </div>
    </div>
  );
}
