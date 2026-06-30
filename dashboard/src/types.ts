export interface PersonNode {
  id: string
  type: 'person'
  label: string
  yearOfBirth: number | null
  boardCount: number
  clusterId: number
}

export interface CompanyNode {
  id: string
  type: 'company'
  code: string
  fullName: string
  catId: number
  clusterId: number
}

export type GraphNode = PersonNode | CompanyNode

export interface GraphEdge {
  source: string
  target: string
  position: string
}

export interface ClusterInfo {
  id: number
  companies: string[]
  personIds: string[]
  size: number
}

export interface GraphData {
  nodes: GraphNode[]
  edges: GraphEdge[]
  clusters: ClusterInfo[]
  stats: {
    totalCompanies: number
    totalPersons: number
    totalClusters: number
    totalEdges: number
  }
}

export interface SelectedNode {
  node: GraphNode
  connectedEdges: GraphEdge[]
  connectedNodes: GraphNode[]
}
