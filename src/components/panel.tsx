import type { ReactNode } from "react";

export function Panel({
  id,
  title,
  description,
  trailing,
  action,
  align,
  children,
}: {
  id?: string;
  title?: string;
  description?: string;
  trailing?: ReactNode;
  action?: ReactNode;
  align?: "center";
  children?: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`rounded-card border border-subtle bg-surface ${align === "center" ? "mx-auto mt-12 w-[min(440px,100%)]" : ""}`}
    >
      {title || trailing ? (
        <div className="flex items-center justify-between gap-2 border-b border-subtle px-3 py-2.5">
          {title ? <h2 className="m-0 font-sans text-sm font-normal leading-snug text-primary">{title}</h2> : <span />}
          {trailing}
        </div>
      ) : null}
      {description || action || children ? (
        <div className="flex flex-col gap-3 p-3">
          {description ? <p className="m-0 font-sans text-sm font-normal text-secondary">{description}</p> : null}
          {children}
          {action ? <div className="flex items-center gap-1.5">{action}</div> : null}
        </div>
      ) : null}
    </section>
  );
}

export function Split({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="rounded-card border border-subtle bg-surface md:sticky md:top-[calc(52px+12px)] md:max-h-[calc(100dvh-52px-24px)] md:overflow-auto">
        {aside}
      </aside>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

export function Stack({ children, grouped = false }: { children: ReactNode; grouped?: boolean }) {
  return <div className={grouped ? "flex flex-col gap-0" : "flex flex-col gap-3"}>{children}</div>;
}
