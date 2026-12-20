export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="origin-stack" aria-hidden>
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className="origin-skeleton" style={{ width: `${100 - (index % 3) * 15}%` }} />
      ))}
    </div>
  )
}
