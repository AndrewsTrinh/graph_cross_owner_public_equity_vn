import { useState, useMemo } from 'react'
import rawData from './data/graph_data.json'
import { GraphData, GraphNode, GraphEdge, SelectedNode } from './types'
import StatsHeader from './components/StatsHeader'
import Sidebar from './components/Sidebar'
import GraphCanvas from './components/GraphCanvas'
import DetailPanel from './components/DetailPanel'

const data = rawData as GraphData

export default function App() {
  const [selectedClusterId, setSelectedClusterId] = useState<number | null>(null)
  const [selectedCatId, setSelectedCatId] = useState<number | null>(null)
  const [minBoardCount, setMinBoardCount] = useState(2)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null)

  const nodeById = useMemo(() => {
    const map = new Map<string, GraphNode>()
    data.nodes.forEach(n => map.set(n.id, n))
    return map
  }, [])

  const edgesByNodeId = useMemo(() => {
    const map = new Map<string, GraphEdge[]>()
    data.edges.forEach(edge => {
      if (!map.has(edge.source)) map.set(edge.source, [])
      if (!map.has(edge.target)) map.set(edge.target, [])
      map.get(edge.source)!.push(edge)
      map.get(edge.target)!.push(edge)
    })
    return map
  }, [])

  const visibleNodeIds = useMemo(() => {
    const ids = new Set<string>()
    const q = searchQuery.toLowerCase().trim()

    data.nodes.forEach(node => {
      if (selectedClusterId !== null && node.clusterId !== selectedClusterId) return
      if (node.type === 'company') {
        if (selectedCatId !== null && node.catId !== selectedCatId) return
        if (q && !node.code.toLowerCase().includes(q) && !node.fullName.toLowerCase().includes(q)) return
      }
      if (node.type === 'person') {
        if (node.boardCount < minBoardCount) return
        if (q && !node.label.toLowerCase().includes(q)) return
      }
      ids.add(node.id)
    })

    // When sector or boardCount filter is active, also show connected companies/persons
    // so the graph stays connected — only prune truly unmatched nodes
    return ids
  }, [selectedClusterId, selectedCatId, minBoardCount, searchQuery])

  const visibleEdges = useMemo(
    () => data.edges.filter(e => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target)),
    [visibleNodeIds]
  )

  const handleNodeClick = (nodeId: string) => {
    const node = nodeById.get(nodeId)
    if (!node) return
    const edges = edgesByNodeId.get(nodeId) ?? []
    const connectedIds = new Set<string>()
    edges.forEach(e => {
      connectedIds.add(e.source)
      connectedIds.add(e.target)
    })
    connectedIds.delete(nodeId)
    const connectedNodes = Array.from(connectedIds)
      .map(id => nodeById.get(id))
      .filter((n): n is GraphNode => n !== undefined)
    setSelectedNode({ node, connectedEdges: edges, connectedNodes })
  }

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-gray-100 overflow-hidden">
      <StatsHeader
        stats={data.stats}
        visibleNodes={visibleNodeIds.size}
        visibleEdges={visibleEdges.length}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          clusters={data.clusters}
          selectedClusterId={selectedClusterId}
          onSelectCluster={id => {
            setSelectedClusterId(id)
            setSelectedNode(null)
          }}
          selectedCatId={selectedCatId}
          onSelectCatId={id => {
            setSelectedCatId(id)
            setSelectedNode(null)
          }}
          minBoardCount={minBoardCount}
          onMinBoardCountChange={setMinBoardCount}
          searchQuery={searchQuery}
          onSearchChange={v => {
            setSearchQuery(v)
            setSelectedNode(null)
          }}
        />
        <GraphCanvas
          allNodes={data.nodes}
          allEdges={data.edges}
          visibleNodeIds={visibleNodeIds}
          selectedNodeId={selectedNode?.node.id ?? null}
          onNodeClick={handleNodeClick}
        />
        {selectedNode && (
          <DetailPanel selected={selectedNode} onClose={() => setSelectedNode(null)} />
        )}
      </div>
    </div>
  )
}
