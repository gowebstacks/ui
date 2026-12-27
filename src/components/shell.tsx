"use client";

import { Fragment, type ReactNode } from "react";

import { IconButton } from "./button";
import { AppLink, LinkProvider, type LinkComponent } from "./link";
import { useTheme } from "./theme-context";

export function AppShell({
  rail,
  children,
  linkComponent,
}: {
  rail: ReactNode;
  children: ReactNode;
  linkComponent?: LinkComponent;
}) {
  const { effective } = useTheme();
  const shell = (
    <div
      className={`origin min-h-dvh bg-canvas font-sans text-[13px] font-normal leading-[1.45] text-primary ${effective === "dark" ? "dark" : "light"}`}
      data-theme={effective}
    >
      {rail}
      <div className="origin-main min-h-dvh pt-[52px] pb-16 pl-12 max-md:p-0 max-md:pb-16">{children}</div>
    </div>
  );
  if (linkComponent) {
    return <LinkProvider component={linkComponent}>{shell}</LinkProvider>;
  }
  return shell;
}

export function AppBody({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3 px-5 pt-4 pb-8">{children}</div>;
}

export function IconRail({
  logo,
  items,
  footer,
  footerExtra,
  label = "Webstacks",
  linkComponent,
}: {
  logo?: ReactNode;
  items: { id: string; label: string; href: string; icon: ReactNode; active?: boolean }[];
  footer?: { id: string; label: string; href: string; icon: ReactNode; active?: boolean; external?: boolean }[];
  footerExtra?: ReactNode;
  label?: string;
  linkComponent?: LinkComponent;
}) {
  return (
    <nav
      className="origin-rail fixed inset-y-0 left-0 z-10 flex w-12 flex-col items-center gap-1 border-r border-subtle bg-canvas pt-[62px] pb-2.5 max-md:inset-x-0 max-md:top-auto max-md:h-14 max-md:w-auto max-md:flex-row max-md:justify-around max-md:border-t max-md:border-r-0 max-md:px-2 max-md:pt-0 max-md:pb-0"
      aria-label={label}
    >
      {logo}
      <div className="flex flex-col items-center gap-1 max-md:flex-row">
        {items.map((item) => (
          <IconButton
            key={item.id}
            label={item.label}
            href={item.href}
            active={item.active}
            tooltipSide="right"
            linkComponent={linkComponent}
          >
            {item.icon}
          </IconButton>
        ))}
      </div>
      {(footer && footer.length > 0) || footerExtra ? (
        <div className="mt-auto flex flex-col items-center gap-1 max-md:mt-0 max-md:flex-row">
          {footer?.map((item) => (
            <IconButton
              key={item.id}
              label={item.label}
              href={item.href}
              active={item.active}
              external={item.external}
              tooltipSide="right"
              linkComponent={linkComponent}
            >
              {item.icon}
            </IconButton>
          ))}
          {footerExtra}
        </div>
      ) : null}
    </nav>
  );
}

export type BreadcrumbItem = { label: string; href?: string; icon?: ReactNode; iconOnly?: boolean };

export function Breadcrumbs({
  items,
  trailing,
  linkComponent,
}: {
  items: BreadcrumbItem[];
  trailing?: ReactNode;
  linkComponent?: LinkComponent;
}) {
  return (
    <nav className="flex min-w-0 items-center gap-0.5 font-sans text-[13px] font-normal text-muted" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const content = item.iconOnly ? (
          <span className="mr-0 grid size-8 place-items-center">{item.icon}</span>
        ) : (
          <>
            {item.icon ? (
              <span className="mr-1.5 inline-flex items-center" aria-hidden>
                {item.icon}
              </span>
            ) : null}
            {item.label}
          </>
        );
        return (
          <Fragment key={`${item.label}-${index}`}>
            {index > 0 ? (
              <span className="px-1 text-muted select-none" aria-hidden>
                /
              </span>
            ) : null}
            {item.href ? (
              <AppLink
                className="inline-flex items-center rounded-control px-2 py-1 font-normal text-secondary no-underline hover:bg-surface-elevated hover:text-primary"
                href={item.href}
                aria-label={item.iconOnly ? item.label : undefined}
                linkComponent={linkComponent}
              >
                {content}
              </AppLink>
            ) : (
              <span
                className="inline-flex items-center overflow-hidden rounded-control px-2 py-1 font-normal text-ellipsis whitespace-nowrap text-primary"
                aria-label={item.iconOnly ? item.label : undefined}
              >
                {content}
              </span>
            )}
          </Fragment>
        );
      })}
      {trailing ? (
        <>
          {items.length > 0 ? (
            <span className="px-1 text-muted select-none" aria-hidden>
              /
            </span>
          ) : null}
          {trailing}
        </>
      ) : null}
    </nav>
  );
}

export function TopBar({
  crumbs,
  trailing,
  actions,
  linkComponent,
}: {
  crumbs: BreadcrumbItem[];
  trailing?: ReactNode;
  actions?: ReactNode;
  linkComponent?: LinkComponent;
}) {
  return (
    <header className="fixed top-0 right-0 left-0 z-20 flex h-[52px] items-center justify-between gap-3 border-b border-subtle bg-canvas px-4">
      <Breadcrumbs items={crumbs} trailing={trailing} linkComponent={linkComponent} />
      {actions ? <div className="origin-no-print flex shrink-0 items-center gap-1.5">{actions}</div> : null}
    </header>
  );
}

function DefaultLogoMark() {
  return (
    <svg className="block h-[18px] w-4 text-primary" width={16} height={18} viewBox="0 0 16 18" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="14" height="16" rx="3" fill="currentColor" />
      <path d="M5 6.2h6v1.5H5zm0 3.1h6v1.5H5zm0 3.1h4.2v1.5H5z" fill="var(--surface-canvas)" />
    </svg>
  );
}

export function LogoMark({
  src,
  lightSrc,
  darkSrc,
  alt = "",
  width = 16,
  height = 18,
  children,
}: {
  src?: string;
  lightSrc?: string;
  darkSrc?: string;
  alt?: string;
  width?: number;
  height?: number;
  children?: ReactNode;
}) {
  const { effective } = useTheme();
  if (children) return <>{children}</>;
  const resolved = src ?? (effective === "dark" ? darkSrc : lightSrc) ?? (effective === "dark" ? lightSrc : darkSrc);
  if (resolved) {
    return <img className="block h-[18px] w-4" src={resolved} alt={alt} width={width} height={height} />;
  }
  return <DefaultLogoMark />;
}
