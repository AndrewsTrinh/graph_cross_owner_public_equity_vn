interface Props {
  stats: {
    totalCompanies: number
    totalPersons: number
    totalClusters: number
    totalEdges: number
  }
  visibleNodes: number
  visibleEdges: number
}

export default function StatsHeader({ stats, visibleNodes, visibleEdges }: Props) {
  const items = [
    { label: 'Companies', value: stats.totalCompanies, color: 'text-emerald-400' },
    { label: 'Cross-Directors', value: stats.totalPersons, color: 'text-blue-400' },
    { label: 'Clusters', value: stats.totalClusters, color: 'text-amber-400' },
    { label: 'Connections', value: stats.totalEdges, color: 'text-purple-400' },
  ]

  return (
    <header className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between shrink-0">
      <div>
        <h1 className="text-base font-bold text-white tracking-tight">
          VN Public Equity — Cross-Ownership Network
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">Board of Directors shared across listed companies</p>
      </div>

      <div className="flex items-center gap-6">
        {items.map(({ label, value, color }) => (
          <div key={label} className="text-center">
            <div className={`text-2xl font-bold ${color}`}>{value.toLocaleString()}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </div>
        ))}
        <div className="w-px h-10 bg-gray-700" />
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-300">{visibleNodes.toLocaleString()}</div>
          <div className="text-xs text-gray-500">Showing nodes</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-300">{visibleEdges.toLocaleString()}</div>
          <div className="text-xs text-gray-500">Showing edges</div>
        </div>
      </div>
    </header>
  )
}
