export default function StatCard({ label, value, sub, color = 'violet' }) {
  const colors = {
    violet: 'border-violet-500/30 bg-violet-500/10',
    green:  'border-green-500/30 bg-green-500/10',
    amber:  'border-amber-500/30 bg-amber-500/10',
    blue:   'border-blue-500/30 bg-blue-500/10',
  }

  return (
    <div className={`border rounded-xl p-4 ${colors[color]}`}>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  )
}