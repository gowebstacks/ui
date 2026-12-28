"use client";

import { useEffect, useState } from "react";

/** Returns the `.origin` theme wrapper so Radix portals inherit `.dark` / `.light`. */
export function useOriginPortalContainer(): HTMLElement | null {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setContainer(document.querySelector<HTMLElement>(".origin"));
  }, []);
  return container;
}

export const usePortalContainer = useOriginPortalContainer;
