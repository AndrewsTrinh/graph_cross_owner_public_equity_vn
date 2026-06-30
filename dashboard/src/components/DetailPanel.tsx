import { SelectedNode, GraphEdge, GraphNode } from '../types'
import { SECTORS } from './Sidebar'

interface Props {
  selected: SelectedNode
  onClose: () => void
}

const POSITION_BADGE: Record<string, string> = {
  'Chairman of BOD': 'bg-amber-900/50 text-amber-300 border-amber-700/50',
  'Vice Chairman of BOD': 'bg-amber-900/40 text-amber-400 border-amber-700/40',
  'CEO/Member of BOD': 'bg-blue-900/50 text-blue-300 border-blue-700/50',
  'Deputy CEO/Member of BOD': 'bg-blue-900/40 text-blue-400 border-blue-700/40',
  'Chief of Supervisory Board': 'bg-purple-900/50 text-purple-300 border-purple-700/50',
  'Member of BOD': 'bg-gray-800 text-gray-300 border-gray-700',
  'Member of Supervisory Board': 'bg-gray-800 text-gray-400 border-gray-700',
}

function positionClass(pos: string) {
  for (const [key, cls] of Object.entries(POSITION_BADGE)) {
    if (pos.includes(key.split('/')[0])) return cls
  }
  return 'bg-gray-800 text-gray-400 border-gray-700'
}

function getCounterpartId(edge: GraphEdge, nodeId: string) {
  return edge.source === nodeId ? edge.target : edge.source
}

export default function DetailPanel({ selected, onClose }: Props) {
  const { node, connectedEdges, connectedNodes } = selected
  const nodeById = new Map<string, GraphNode>(connectedNodes.map(n => [n.id, n]))

  return (
    <aside className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col overflow-hidden shrink-0">
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-gray-800">
        <div className="flex-1 min-w-0">
          {node.type === 'company' ? (
            <>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: SECTORS[node.catId]?.color ?? '#6b7280' }}
                />
                <span className="text-xs text-gray-500">{SECTORS[node.catId]?.label ?? 'Unknown'}</span>
              </div>
              <h2 className="text-lg font-bold text-white">{node.code}</h2>
              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{node.fullName}</p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
                <span className="text-xs text-gray-500">Director</span>
              </div>
              <h2 className="text-base font-bold text-white leading-tight">{node.label}</h2>
              {node.yearOfBirth && (
                <p className="text-xs text-gray-500 mt-0.5">Born {node.yearOfBirth}</p>
              )}
            </>
          )}
        </div>
        <button
          onClick={onClose}
          className="ml-2 shrink-0 text-gray-600 hover:text-gray-300 transition-colors text-lg leading-none"
        >
          ×
        </button>
      </div>

      {/* Meta badges */}
      <div className="flex gap-2 px-4 pt-3 pb-2 flex-wrap">
        <span className="px-2 py-0.5 bg-gray-800 border border-gray-700 rounded-full text-xs text-gray-400">
          Cluster #{node.clusterId + 1}
        </span>
        {node.type === 'person' && (
          <span className={`px-2 py-0.5 rounded-full text-xs border ${
            node.boardCount >= 5
              ? 'bg-red-900/40 border-red-700/50 text-red-300'
              : 'bg-indigo-900/40 border-indigo-700/50 text-indigo-300'
          }`}>
            {node.boardCount} boards
          </span>
        )}
        {node.type === 'company' && (
          <span className="px-2 py-0.5 bg-gray-800 border border-gray-700 rounded-full text-xs text-gray-400">
            {connectedEdges.length} cross-director{connectedEdges.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Connection list */}
      <div className="px-4 pb-2 border-b border-gray-800">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {node.type === 'company' ? 'Cross-Directors' : 'Board Positions'}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {connectedEdges.map((edge, i) => {
          const counterpartId = getCounterpartId(edge, node.id)
          const counterpart = nodeById.get(counterpartId)
          return (
            <div
              key={i}
              className="px-4 py-3 border-b border-gray-800/60 hover:bg-gray-800/40 transition-colors"
            >
              {node.type === 'company' ? (
                // Show person info
                <div>
                  <div className="text-sm font-medium text-gray-200 mb-1">
                    {counterpart && counterpart.type === 'person' ? counterpart.label : counterpartId}
                  </div>
                  {counterpart && counterpart.type === 'person' && counterpart.yearOfBirth && (
                    <div className="text-xs text-gray-600 mb-1.5">
                      Born {counterpart.yearOfBirth} · {counterpart.boardCount} boards total
                    </div>
                  )}
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs border ${positionClass(edge.position)}`}>
                    {edge.position}
                  </span>
                </div>
              ) : (
                // Show company info
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {counterpart && counterpart.type === 'company' && (
                      <span
                        className="w-2 h-2 rounded-sm shrink-0"
                        style={{ backgroundColor: SECTORS[counterpart.catId]?.color ?? '#6b7280' }}
                      />
                    )}
                    <span className="text-sm font-bold text-gray-200">
                      {counterpart && counterpart.type === 'company' ? counterpart.code : counterpartId.replace('company_', '')}
                    </span>
                  </div>
                  {counterpart && counterpart.type === 'company' && (
                    <div className="text-xs text-gray-600 mb-1.5 leading-relaxed">{counterpart.fullName}</div>
                  )}
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs border ${positionClass(edge.position)}`}>
                    {edge.position}
                  </span>
                </div>
              )}
            </div>
          )
        })}
        {connectedEdges.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-gray-600">No connections in current view</div>
        )}
      </div>
    </aside>
  )
}
