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
    <div className="origin" data-theme={effective}>
      {rail}
      <div className="origin-main">{children}</div>
    </div>
  );
  if (linkComponent) {
    return <LinkProvider component={linkComponent}>{shell}</LinkProvider>;
  }
  return shell;
}

export function AppBody({ children }: { children: ReactNode }) {
  return <div className="origin-body">{children}</div>;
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
    <nav className="origin-rail" aria-label={label}>
      {logo}
      <div className="origin-rail-group">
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
        <div className="origin-rail-footer">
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
    <nav className="origin-crumbs" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const content = item.iconOnly ? (
          <span className="origin-crumbs-icon origin-crumbs-icon-only">{item.icon}</span>
        ) : (
          <>
            {item.icon ? (
              <span className="origin-crumbs-icon" aria-hidden>
                {item.icon}
              </span>
            ) : null}
            {item.label}
          </>
        );
        return (
          <Fragment key={`${item.label}-${index}`}>
            {index > 0 ? (
              <span className="origin-crumbs-sep" aria-hidden>
                /
              </span>
            ) : null}
            {item.href ? (
              <AppLink
                href={item.href}
                aria-label={item.iconOnly ? item.label : undefined}
                linkComponent={linkComponent}
              >
                {content}
              </AppLink>
            ) : (
              <span className="origin-crumbs-current" aria-label={item.iconOnly ? item.label : undefined}>
                {content}
              </span>
            )}
          </Fragment>
        );
      })}
      {trailing ? (
        <>
          {items.length > 0 ? (
            <span className="origin-crumbs-sep" aria-hidden>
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
    <header className="origin-top">
      <Breadcrumbs items={crumbs} trailing={trailing} linkComponent={linkComponent} />
      {actions ? <div className="origin-actions origin-no-print">{actions}</div> : null}
    </header>
  );
}

function DefaultLogoMark() {
  return (
    <svg
      className="origin-logo"
      width={16}
      height={18}
      viewBox="0 0 16 18"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="14" height="16" rx="3" fill="currentColor" />
      <path d="M5 6.2h6v1.5H5zm0 3.1h6v1.5H5zm0 3.1h4.2v1.5H5z" fill="var(--origin-canvas)" />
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
    return <img className="origin-logo" src={resolved} alt={alt} width={width} height={height} />;
  }
  return <DefaultLogoMark />;
}
