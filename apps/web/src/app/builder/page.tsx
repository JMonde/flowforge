'use client'

import { useState, useCallback } from 'react'
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  NodeTypes,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { SourceNode } from '@/components/builder/nodes/SourceNode'
import { TransformNode } from '@/components/builder/nodes/TransformNode'
import { SinkNode } from '@/components/builder/nodes/SinkNode'
import { NodePalette } from '@/components/builder/NodePalette'
import { ConfigPanel } from '@/components/config/ConfigPanel'
import { Header } from '@/components/layout/Header'

const nodeTypes: NodeTypes = {
  source: SourceNode,
  transform: TransformNode,
  sink: SinkNode,
  custom: SourceNode,
}

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'source',
    position: { x: 100, y: 100 },
    data: { 
      label: 'API Source', 
      nodeType: 'api_source',
      config: { endpoint: 'https://api.example.com/events' }
    },
  },
  {
    id: '2',
    type: 'transform',
    position: { x: 400, y: 100 },
    data: { 
      label: 'Python Transform', 
      nodeType: 'python_transform',
      config: { code: "return event" }
    },
  },
  {
    id: '3',
    type: 'sink',
    position: { x: 700, y: 100 },
    data: { 
      label: 'Database Sink', 
      nodeType: 'db_sink',
      config: { tableName: 'events' }
    },
  },
]

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e2-3', source: '2', target: '3', animated: true },
]

export default function BuilderPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [isPaletteOpen, setIsPaletteOpen] = useState(true)
  const [isConfigPanelOpen, setIsConfigPanelOpen] = useState(true)
  const [pipelineName, setPipelineName] = useState('Untitled Pipeline')

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges],
  )

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node)
    setIsConfigPanelOpen(true)
  }, [])

  const onPaneClick = useCallback(() => {
    setSelectedNode(null)
    setIsConfigPanelOpen(false)
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const type = event.dataTransfer.getData('application/reactflow')
      if (!type) return

      const bounds = event.currentTarget.getBoundingClientRect()
      const position = {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      }

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { 
          label: type.charAt(0).toUpperCase() + type.slice(1),
          nodeType: type,
          config: {}
        },
      }

      setNodes((nds) => nds.concat(newNode))
    },
    [setNodes],
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onSave = useCallback(() => {
    const pipeline = {
      name: pipelineName,
      dag: { nodes, edges },
    }
    console.log('Saving pipeline:', pipeline)
    alert('Pipeline saved! (Check console for JSON)')
  }, [pipelineName, nodes, edges])

  return (
    <div className="h-screen flex flex-col">
      <Header 
        title={pipelineName}
        onTitleChange={setPipelineName}
        onSave={onSave}
      />
      
      <div className="flex-1 flex overflow-hidden">
        {/* Node Palette */}
        {isPaletteOpen && (
          <NodePalette 
            onClose={() => setIsPaletteOpen(false)}
          />
        )}

        {/* React Flow Canvas */}
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            fitView
            snapToGrid
            snapGrid={[15, 15]}
          >
            <Controls />
            <Background variant="dots" gap={15} size={1} />
          </ReactFlow>

          {/* Toggle Palette Button */}
          {!isPaletteOpen && (
            <button
              onClick={() => setIsPaletteOpen(true)}
              className="absolute top-4 left-4 bg-white dark:bg-gray-800 shadow-md rounded-lg p-2 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              📦
            </button>
          )}
        </div>

        {/* Configuration Panel */}
        {isConfigPanelOpen && selectedNode && (
          <ConfigPanel
            node={selectedNode}
            onClose={() => setIsConfigPanelOpen(false)}
            onUpdate={(updates) => {
              setNodes((nds) =>
                nds.map((node) => {
                  if (node.id === selectedNode.id) {
                    return { ...node, data: { ...node.data, ...updates } }
                  }
                  return node
                })
              )
            }}
          />
        )}
      </div>
    </div>
  )
}
