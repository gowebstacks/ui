"use client";

import * as RadixTooltip from "@radix-ui/react-tooltip";
import type { ReactNode } from "react";

import { useOriginPortalContainer } from "./use-portal-container";

export function Tooltip({
  label,
  children,
  side = "top",
  align = "center",
  delay = 200,
}: {
  label: ReactNode;
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  delay?: number;
}) {
  const portalContainer = useOriginPortalContainer();
  return (
    <RadixTooltip.Provider delayDuration={delay}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal container={portalContainer}>
          <RadixTooltip.Content
            className="z-40 max-w-[260px] rounded-control border border-subtle bg-surface-dark px-2.5 py-1.5 font-sans text-xs font-normal leading-snug text-on-dark shadow-popover"
            side={side}
            align={align}
            sideOffset={6}
          >
            {label}
            <RadixTooltip.Arrow className="fill-surface-dark" width={10} height={5} />
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
}

export function InfoTip({ label }: { label: ReactNode }) {
  return (
    <Tooltip label={label}>
      <span className="inline-flex cursor-help items-center justify-center text-muted transition-colors hover:text-secondary focus-visible:text-secondary focus:outline-none" tabIndex={0} aria-label="More info">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" width="12" height="12">
          <path
            fillRule="evenodd"
            d="M15 8A7 7 0 1 1 1 8a7 7 0 0 1 14 0ZM9 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM6.75 8a.75.75 0 0 0 0 1.5h.75v1.75a.75.75 0 0 0 1.5 0v-2.5A.75.75 0 0 0 8.25 8h-1.5Z"
            clipRule="evenodd"
          />
        </svg>
      </span>
    </Tooltip>
  );
}
