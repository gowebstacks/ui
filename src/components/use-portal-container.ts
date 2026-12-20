"use client";

import { useEffect, useState } from "react";

/** Returns the `.origin` theme wrapper element so Radix Portals mount inside
 * the themed scope. Without this, portaled content lands on document.body
 * where theme tokens (`--origin-surface`, `--color-*`) are undefined and
 * dark-mode surfaces render transparent. Returns null during SSR and on the
 * first client render — Radix falls back to document.body, which is fine
 * until the hook resolves on mount. */
export function useOriginPortalContainer(): HTMLElement | null {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setContainer(document.querySelector<HTMLElement>(".origin"));
  }, []);
  return container;
}

export const usePortalContainer = useOriginPortalContainer;
