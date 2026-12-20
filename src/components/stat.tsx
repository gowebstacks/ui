export function Stat({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="origin-stats">
      {items.map((item) => (
        <div key={item.label} className="origin-stat">
          <div className="origin-stat-label">{item.label}</div>
          <div className="origin-stat-value">{item.value}</div>
        </div>
      ))}
    </div>
  )
}
