export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          className="ui-skeleton h-3 rounded-control bg-[linear-gradient(90deg,var(--surface-elevated)_25%,var(--line-default)_37%,var(--surface-elevated)_63%)] bg-[length:400%_100%] [animation:ui-shimmer_1.4s_ease_infinite]"
          style={{ width: `${100 - (index % 3) * 15}%` }}
        />
      ))}
    </div>
  );
}
