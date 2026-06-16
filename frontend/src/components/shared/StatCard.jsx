export default function StatCard({ label, value, sub, icon, color = 'green' }) {
  const colorMap = {
    green:  'bg-green-50 text-green-500',
    amber:  'bg-amber-50 text-amber-500',
    blue:   'bg-blue-50 text-blue-500',
    purple: 'bg-purple-50 text-purple-500',
  };

  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <span className="stat-label">{label}</span>
        {icon && (
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm ${colorMap[color]}`}>
            <i className={`ti ti-${icon}`} />
          </span>
        )}
      </div>
      <div className="stat-val">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}
