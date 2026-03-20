'use client'

interface NodePaletteProps {
  onClose: () => void
}

const nodeTypes = [
  {
    category: 'Sources',
    items: [
      { type: 'source', label: 'API Source', icon: '🌐', nodeType: 'api_source' },
      { type: 'source', label: 'Kafka Source', icon: '📥', nodeType: 'kafka_source' },
      { type: 'source', label: 'Database Source', icon: '🗄️', nodeType: 'db_source' },
      { type: 'source', label: 'Webhook', icon: '🪝', nodeType: 'webhook_source' },
    ],
  },
  {
    category: 'Transforms',
    items: [
      { type: 'transform', label: 'Python', icon: '🐍', nodeType: 'python_transform' },
      { type: 'transform', label: 'SQL', icon: '📊', nodeType: 'sql_transform' },
      { type: 'transform', label: 'Filter', icon: '🔍', nodeType: 'filter_transform' },
      { type: 'transform', label: 'Aggregate', icon: '📈', nodeType: 'aggregate_transform' },
    ],
  },
  {
    category: 'Sinks',
    items: [
      { type: 'sink', label: 'Kafka Sink', icon: '📤', nodeType: 'kafka_sink' },
      { type: 'sink', label: 'Database Sink', icon: '💾', nodeType: 'db_sink' },
      { type: 'sink', label: 'S3 Sink', icon: '🪣', nodeType: 's3_sink' },
      { type: 'sink', label: 'API Sink', icon: '🔗', nodeType: 'api_sink' },
    ],
  },
]

export function NodePalette({ onClose }: NodePaletteProps) {
  const onDragStart = (event: React.DragEvent, nodeType: string, nodeData: any) => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.setData('nodeData', JSON.stringify(nodeData))
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h2 className="font-semibold">Nodes</h2>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          ✕
        </button>
      </div>

      <div className="p-4 space-y-6">
        {nodeTypes.map((group) => (
          <div key={group.category}>
            <h3 className="text-sm font-medium text-gray-500 uppercase mb-3">
              {group.category}
            </h3>
            <div className="space-y-2">
              {group.items.map((item) => (
                <div
                  key={item.nodeType}
                  draggable
                  onDragStart={(e) => onDragStart(e, item.type, { nodeType: item.nodeType })}
                  className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-move hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors border border-gray-200 dark:border-gray-600"
                >
                  <div className="text-xl">{item.icon}</div>
                  <div className="text-sm font-medium">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          Drag nodes to the canvas
        </div>
      </div>
    </div>
  )
}
