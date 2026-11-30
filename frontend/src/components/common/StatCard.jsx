export default function StatCard({ title, value, icon: Icon, color = 'blue', subtitle }) {
  const colorMap = {
    blue: { bg: 'bg-blue-50', icon: 'text-blue-600', border: 'border-blue-100' },
    green: { bg: 'bg-green-50', icon: 'text-green-600', border: 'border-green-100' },
    yellow: { bg: 'bg-yellow-50', icon: 'text-yellow-600', border: 'border-yellow-100' },
    purple: { bg: 'bg-purple-50', icon: 'text-purple-600', border: 'border-purple-100' },
    red: { bg: 'bg-red-50', icon: 'text-red-600', border: 'border-red-100' },
    slate: { bg: 'bg-slate-100', icon: 'text-slate-600', border: 'border-slate-200' },
  }
  const c = colorMap[color] || colorMap.blue

  return (
    <div className="card p-6 flex items-start gap-4">
      {Icon && (
        <div className={`flex-shrink-0 p-3 rounded-xl ${c.bg} border ${c.border}`}>
          <Icon size={22} className={c.icon} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500 truncate">{title}</p>
        <p className="mt-1 text-2xl font-bold text-slate-900">{value ?? '—'}</p>
        {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
      </div>
    </div>
  )
}
