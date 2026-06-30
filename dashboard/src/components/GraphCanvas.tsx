import { useEffect, useRef } from 'react'
import cytoscape from 'cytoscape'
import fcose from 'cytoscape-fcose'
import { GraphNode, GraphEdge } from '../types'

cytoscape.use(fcose)

const CAT_COLORS: Record<number, string> = {
  1: '#10b981',
  2: '#3b82f6',
  3: '#f59e0b',
  0: '#6b7280',
}

const LEGEND = [
  { color: '#10b981', label: 'Manufacturing' },
  { color: '#3b82f6', label: 'Finance & Services' },
  { color: '#f59e0b', label: 'Technology & Others' },
  { color: '#6366f1', label: 'Director (2-4 boards)' },
  { color: '#ef4444', label: 'Key Director (5+ boards)' },
]

interface Props {
  allNodes: GraphNode[]
  allEdges: GraphEdge[]
  visibleNodeIds: Set<string>
  selectedNodeId: string | null
  onNodeClick: (id: string) => void
}

export default function GraphCanvas({
  allNodes,
  allEdges,
  visibleNodeIds,
  selectedNodeId,
  onNodeClick,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<cytoscape.Core | null>(null)

  // Init Cytoscape once with all data
  useEffect(() => {
    if (!containerRef.current) return

    const elements: cytoscape.ElementDefinition[] = [
      ...allNodes.map(n => ({
        data: {
          id: n.id,
          type: n.type,
          label: n.type === 'company' ? n.code : n.label.split(' ').pop() ?? n.label,
          catId: n.type === 'company' ? n.catId : 0,
          boardCount: n.type === 'person' ? n.boardCount : 1,
        },
      })),
      ...allEdges.map((e, i) => ({
        data: {
          id: `e${i}`,
          source: e.source,
          target: e.target,
          label: e.position,
        },
      })),
    ]

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        // Company nodes
        {
          selector: 'node[type="company"][catId=1]',
          style: { 'background-color': CAT_COLORS[1] },
        },
        {
          selector: 'node[type="company"][catId=2]',
          style: { 'background-color': CAT_COLORS[2] },
        },
        {
          selector: 'node[type="company"][catId=3]',
          style: { 'background-color': CAT_COLORS[3] },
        },
        {
          selector: 'node[type="company"][catId=0]',
          style: { 'background-color': CAT_COLORS[0] },
        },
        {
          selector: 'node[type="company"]',
          style: {
            label: 'data(label)',
            width: 28,
            height: 28,
            'font-size': 9,
            color: '#ffffff',
            'text-valign': 'center',
            'text-halign': 'center',
            'font-weight': 'bold',
            'text-outline-width': 0,
            shape: 'roundrectangle',
          },
        },
        // Person nodes
        {
          selector: 'node[type="person"]',
          style: {
            'background-color': '#6366f1',
            label: 'data(label)',
            shape: 'ellipse',
            width: 'mapData(boardCount, 2, 15, 16, 52)',
            height: 'mapData(boardCount, 2, 15, 16, 52)',
            'font-size': 8,
            color: '#c4b5fd',
            'text-valign': 'bottom',
            'text-margin-y': 4,
            'text-outline-color': '#111827',
            'text-outline-width': 2,
          },
        },
        {
          selector: 'node[type="person"][boardCount >= 5]',
          style: { 'background-color': '#ef4444', color: '#fca5a5' },
        },
        // Edges
        {
          selector: 'edge',
          style: {
            width: 1,
            'line-color': '#374151',
            opacity: 0.5,
            'curve-style': 'straight',
          },
        },
        // Selection states
        {
          selector: 'node.selected',
          style: {
            'border-width': 3,
            'border-color': '#fbbf24',
            'border-opacity': 1,
          },
        },
        {
          selector: 'node.neighbor',
          style: {
            'border-width': 2,
            'border-color': '#fbbf24',
            'border-opacity': 0.7,
          },
        },
        {
          selector: 'node.dimmed',
          style: { opacity: 0.12 },
        },
        {
          selector: 'edge.highlighted',
          style: {
            'line-color': '#fbbf24',
            opacity: 1,
            width: 2,
          },
        },
        {
          selector: 'edge.dimmed',
          style: { opacity: 0.04 },
        },
      ],
      layout: {
        name: 'fcose',
        animate: true,
        animationDuration: 800,
        randomize: true,
        idealEdgeLength: 80,
        nodeRepulsion: 6000,
        numIter: 2500,
        fit: true,
        padding: 40,
      } as Parameters<cytoscape.Core['layout']>[0],
      wheelSensitivity: 0.25,
      minZoom: 0.05,
      maxZoom: 4,
    })

    cy.on('tap', 'node', evt => {
      onNodeClick(evt.target.id() as string)
    })

    cy.on('tap', evt => {
      if (evt.target === cy) {
        cy.elements().removeClass('selected neighbor dimmed highlighted')
      }
    })

    cyRef.current = cy
    return () => {
      cy.destroy()
      cyRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update visibility when filter changes
  useEffect(() => {
    const cy = cyRef.current
    if (!cy) return

    cy.batch(() => {
      cy.nodes().forEach(node => {
        const visible = visibleNodeIds.has(node.id())
        node.style('display', visible ? 'element' : 'none')
      })
      cy.edges().forEach(edge => {
        const visible =
          visibleNodeIds.has(edge.source().id()) && visibleNodeIds.has(edge.target().id())
        edge.style('display', visible ? 'element' : 'none')
      })
    })

    // Fit viewport to visible nodes
    const visible = cy.nodes(':visible')
    if (visible.length > 0) {
      cy.animate({ fit: { eles: visible, padding: 50 }, duration: 300 })
    }
  }, [visibleNodeIds])

  // Highlight selected node + neighbours
  useEffect(() => {
    const cy = cyRef.current
    if (!cy) return

    cy.elements().removeClass('selected neighbor dimmed highlighted')

    if (!selectedNodeId) return

    const selected = cy.getElementById(selectedNodeId)
    if (selected.empty()) return

    selected.addClass('selected')
    const neighbors = selected.neighborhood().nodes()
    neighbors.addClass('neighbor')
    selected.connectedEdges().addClass('highlighted')
    cy.nodes().not(selected).not(neighbors).addClass('dimmed')
    cy.edges().not(selected.connectedEdges()).addClass('dimmed')
  }, [selectedNodeId])

  return (
    <div className="flex-1 relative bg-gray-950 overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-gray-900/85 backdrop-blur-sm border border-gray-800 rounded-xl px-3.5 py-3 text-xs">
        <div className="font-semibold text-gray-300 mb-2">Legend</div>
        <div className="space-y-1.5">
          {LEGEND.map(({ color, label }) => (
            <div key={label} className="flex items-center gap-2 text-gray-400">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: color }}
              />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Controls hint */}
      <div className="absolute top-3 right-3 text-xs text-gray-600 bg-gray-900/70 backdrop-blur-sm rounded-lg px-3 py-2 border border-gray-800">
        Scroll to zoom · Drag to pan · Click node for details
      </div>
    </div>
  )
}
