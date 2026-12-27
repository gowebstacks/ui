import type { ReactNode } from "react";

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-card border border-subtle bg-surface">
      <div className="px-4 py-7 text-left">
        <h1 className="m-0 font-sans text-[15px] font-normal text-primary">{title}</h1>
        <p className="mt-1.5 mb-0 font-sans text-sm font-normal text-secondary">{body}</p>
        {action ? <div className="mt-3 flex items-center gap-1.5">{action}</div> : null}
      </div>
    </div>
  );
}
