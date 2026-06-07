export default function StatsBar({ users, isLoading }) {
  const total = users.length
  const admins = users.filter((u) => u.role === 'Admin').length
  const managers = users.filter((u) => u.role === 'Manager').length
  const standard = total - admins - managers

  const cards = [
    { label: 'Total users', value: total, accent: 'blue' },
    { label: 'Administrators', value: admins, accent: 'violet' },
    { label: 'Managers', value: managers, accent: 'amber' },
    { label: 'Standard users', value: standard, accent: 'slate' },
  ]

  return (
    <div className="stats-bar">
      {cards.map((card) => (
        <div key={card.label} className={`stat-card stat-card--${card.accent}`}>
          <span className="stat-card__label">{card.label}</span>
          <strong className="stat-card__value">{isLoading ? '—' : card.value}</strong>
        </div>
      ))}
    </div>
  )
}
