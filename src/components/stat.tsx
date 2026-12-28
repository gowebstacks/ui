export function Stat({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-px overflow-hidden rounded-card border border-subtle bg-surface-sunken">
      {items.map((item) => (
        <div key={item.label} className="bg-surface px-3 py-2">
          <div className="font-sans text-xs font-normal text-muted">{item.label}</div>
          <div className="mt-0.5 font-sans text-sm font-normal text-primary">{item.value}</div>
        </div>
      ))}
    </div>
  );
}
