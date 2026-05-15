const colors = {
  blue: 'from-blue-500 to-blue-600',
  green: 'from-emerald-500 to-emerald-600',
  purple: 'from-purple-500 to-purple-600',
  orange: 'from-orange-500 to-orange-600',
}

function MetricCard({ label, value, subtext, color = 'blue' }) {
  return (
    <div className={`rounded-xl bg-linear-to-br ${colors[color]} p-5 text-white shadow-lg`}>
      <p className="text-xs uppercase tracking-wider opacity-90">{label}</p>
      <h3 className="mt-2 text-3xl font-bold">{value}</h3>
      {subtext && <p className="mt-1 text-xs opacity-80">{subtext}</p>}
    </div>
  )
}

export default MetricCard
