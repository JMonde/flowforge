import { Handle, Position, NodeProps } from 'reactflow'

interface TransformNodeData {
  label: string
  nodeType: string
  config?: Record<string, any>
}

export function TransformNode({ data, selected }: NodeProps<TransformNodeData>) {
  const icons: Record<string, string> = {
    python_transform: '🐍',
    sql_transform: '📊',
    filter_transform: '🔍',
    aggregate_transform: '📈',
  }

  const icon = icons[data.nodeType] || '⚙️'

  return (
    <div
      className={`bg-white dark:bg-gray-800 border-2 rounded-lg shadow-lg p-4 min-w-[200px] ${
        selected ? 'border-purple-500' : 'border-gray-300 dark:border-gray-600'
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
      
      {data.config?.code && (
        <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded p-2 mt-2 font-mono truncate">
          {data.config.code.substring(0, 50)}...
        </div>
      )}

      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-purple-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-purple-500"
      />
    </div>
  )
}
