import { ClusterInfo } from '../types'

export const SECTORS: Record<number, { label: string; color: string }> = {
  1: { label: 'Manufacturing', color: '#10b981' },
  2: { label: 'Finance & Services', color: '#3b82f6' },
  3: { label: 'Technology & Others', color: '#f59e0b' },
}

interface Props {
  clusters: ClusterInfo[]
  selectedClusterId: number | null
  onSelectCluster: (id: number | null) => void
  selectedCatId: number | null
  onSelectCatId: (id: number | null) => void
  minBoardCount: number
  onMinBoardCountChange: (v: number) => void
  searchQuery: string
  onSearchChange: (v: string) => void
}

export default function Sidebar({
  clusters,
  selectedClusterId,
  onSelectCluster,
  selectedCatId,
  onSelectCatId,
  minBoardCount,
  onMinBoardCountChange,
  searchQuery,
  onSearchChange,
}: Props) {
  const topClusters = clusters.filter(c => c.companies.length >= 2)

  return (
    <aside className="w-72 bg-gray-900 border-r border-gray-800 flex flex-col overflow-hidden shrink-0">
      {/* Filters */}
      <div className="p-4 space-y-5 border-b border-gray-800">
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
            Search
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Company code or director name…"
            className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
            Min boards per director: <span className="text-indigo-400 font-bold">{minBoardCount}</span>
          </label>
          <input
            type="range"
            min={2}
            max={12}
            value={minBoardCount}
            onChange={e => onMinBoardCountChange(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
          <div className="flex justify-between text-xs text-gray-600 mt-0.5">
            <span>2</span><span>12</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Sector
          </label>
          <div className="flex flex-wrap gap-2">
            {Object.entries(SECTORS).map(([id, { label, color }]) => {
              const catId = Number(id)
              const active = selectedCatId === catId
              return (
                <button
                  key={id}
                  onClick={() => onSelectCatId(active ? null : catId)}
                  className="px-2.5 py-1 rounded-full text-xs font-medium transition-all border"
                  style={
                    active
                      ? { backgroundColor: color, borderColor: color, color: '#fff' }
                      : { borderColor: color + '55', color: color }
                  }
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Cluster list */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Clusters ({topClusters.length})
        </span>
        {selectedClusterId !== null && (
          <button
            onClick={() => onSelectCluster(null)}
            className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1.5">
        {topClusters.map(cluster => {
          const active = selectedClusterId === cluster.id
          const preview = cluster.companies.slice(0, 4).join(', ')
          const overflow = cluster.companies.length > 4 ? ` +${cluster.companies.length - 4}` : ''
          return (
            <button
              key={cluster.id}
              onClick={() => onSelectCluster(active ? null : cluster.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-750 hover:text-white'
              }`}
            >
              <div className="font-semibold text-xs mb-0.5 flex items-center justify-between">
                <span>Cluster #{cluster.id + 1}</span>
                <span className={`text-xs ${active ? 'text-indigo-200' : 'text-gray-500'}`}>
                  {cluster.size} nodes
                </span>
              </div>
              <div className={`text-xs leading-relaxed ${active ? 'text-indigo-200' : 'text-gray-500'}`}>
                {preview}{overflow}
              </div>
              <div className={`text-xs mt-1 ${active ? 'text-indigo-300' : 'text-gray-600'}`}>
                {cluster.companies.length} co · {cluster.personIds.length} directors
              </div>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
