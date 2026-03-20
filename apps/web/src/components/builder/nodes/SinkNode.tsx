import { Handle, Position, NodeProps } from 'reactflow'

interface SinkNodeData {
  label: string
  nodeType: string
  config?: Record<string, any>
}

export function SinkNode({ data, selected }: NodeProps<SinkNodeData>) {
  const icons: Record<string, string> = {
    kafka_sink: '📤',
    db_sink: '💾',
    s3_sink: '🪣',
    api_sink: '🔗',
  }

  const icon = icons[data.nodeType] || '🎯'

  return (
    <div
      className={`bg-white dark:bg-gray-800 border-2 rounded-lg shadow-lg p-4 min-w-[200px] ${
        selected ? 'border-green-500' : 'border-gray-300 dark:border-gray-600'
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
      
      {data.config?.tableName && (
        <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded p-2 mt-2">
          Table: {data.config.tableName}
        </div>
      )}
      
      {data.config?.bucket && (
        <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded p-2 mt-2">
          Bucket: {data.config.bucket}
        </div>
      )}

      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-green-500"
      />
    </div>
  )
}
