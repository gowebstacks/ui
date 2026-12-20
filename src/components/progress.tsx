export function Progress({
  value,
  max,
  label,
  detail,
  running,
  error,
}: {
  value: number
  max: number
  label?: string
  detail?: string
  running?: string
  error?: string
}) {
  const width = max === 0 ? 0 : Math.min(100, (value / max) * 100)
  return (
    <div aria-live="polite">
      <div
        className="origin-progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={label}
      >
        <span className="origin-progress-bar" style={{ width: `${width}%` }} />
      </div>
      {running ? <p className="origin-progress-running">Running: {running}</p> : null}
      {detail ? <p className="origin-progress-copy">{detail}</p> : null}
      {error ? <p className="origin-error">{error}</p> : null}
    </div>
  )
}
