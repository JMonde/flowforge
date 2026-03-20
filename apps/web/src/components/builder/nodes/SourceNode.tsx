import { Handle, Position, NodeProps } from 'reactflow'

interface SourceNodeData {
  label: string
  nodeType: string
  config?: Record<string, any>
}

export function SourceNode({ data, selected }: NodeProps<SourceNodeData>) {
  const icons: Record<string, string> = {
    api_source: '🌐',
    kafka_source: '📥',
    db_source: '🗄️',
    webhook_source: '🪝',
  }

  const icon = icons[data.nodeType] || '🌐'

  return (
    <div
      className={`bg-white dark:bg-gray-800 border-2 rounded-lg shadow-lg p-4 min-w-[200px] ${
        selected ? 'border-blue-500' : 'border-gray-300 dark:border-gray-600'
      }`}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="text-2xl">{icon}</div>
        <div>
          <div className="font-semibold text-gray-900 dark:text-gray-100">
            {data.label}
          </div>
          <div className="text-xs text-gray-500 uppercase">{data.nodeType}</div>
        </div>
      </div>
      
      {data.config?.endpoint && (
        <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded p-2 mt-2">
          {data.config.endpoint}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-blue-500"
      />
    </div>
  )
}
