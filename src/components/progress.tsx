export function Progress({
  value,
  max,
  label,
  detail,
  running,
  error,
}: {
  value: number;
  max: number;
  label?: string;
  detail?: string;
  running?: string;
  error?: string;
}) {
  const width = max === 0 ? 0 : Math.min(100, (value / max) * 100);
  return (
    <div aria-live="polite">
      <div
        className="h-1 overflow-hidden rounded-full bg-[var(--line-default)]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={label}
      >
        <span className="ui-progress-bar block h-full bg-[var(--fg-primary)] transition-[width] duration-200" style={{ width: `${width}%` }} />
      </div>
      {running ? <p className="mt-1.5 mb-0 font-sans text-sm font-normal text-primary">Running: {running}</p> : null}
      {detail ? <p className="mt-1.5 mb-0 font-sans text-sm font-normal text-secondary">{detail}</p> : null}
      {error ? (
        <p className="mt-1.5 mb-0 font-sans text-xs font-normal text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
