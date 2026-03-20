'use client'

import { useState } from 'react'
import { Node } from 'reactflow'

interface ConfigPanelProps {
  node: Node
  onClose: () => void
  onUpdate: (updates: any) => void
}

export function ConfigPanel({ node, onClose, onUpdate }: ConfigPanelProps) {
  const [config, setConfig] = useState(node.data.config || {})

  const handleChange = (key: string, value: any) => {
    const newConfig = { ...config, [key]: value }
    setConfig(newConfig)
    onUpdate({ config: newConfig })
  }

  const renderConfigFields = () => {
    const nodeType = node.data.nodeType

    switch (nodeType) {
      case 'api_source':
        return (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Endpoint URL</label>
              <input
                type="text"
                value={config.endpoint || ''}
                onChange={(e) => handleChange('endpoint', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                placeholder="https://api.example.com/events"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Method</label>
              <select
                value={config.method || 'GET'}
                onChange={(e) => handleChange('method', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Poll Interval (ms)</label>
              <input
                type="number"
                value={config.pollInterval || 5000}
                onChange={(e) => handleChange('pollInterval', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              />
            </div>
          </>
        )

      case 'python_transform':
        return (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Python Code</label>
              <textarea
                value={config.code || 'return event'}
                onChange={(e) => handleChange('code', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 font-mono text-sm"
                rows={8}
                placeholder="return event"
              />
              <p className="text-xs text-gray-500 mt-1">
                The `event` variable contains the input data
              </p>
            </div>
          </>
        )

      case 'db_sink':
        return (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Connection String</label>
              <input
                type="text"
                value={config.connectionString || ''}
                onChange={(e) => handleChange('connectionString', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                placeholder="postgresql://localhost:5432/db"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Table Name</label>
              <input
                type="text"
                value={config.tableName || ''}
                onChange={(e) => handleChange('tableName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                placeholder="events"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Batch Size</label>
              <input
                type="number"
                value={config.batchSize || 100}
                onChange={(e) => handleChange('batchSize', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
              />
            </div>
          </>
        )

      default:
        return (
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Configuration options for {node.data.label} will appear here.
          </div>
        )
    }
  }

  return (
    <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 overflow-y-auto">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="font-semibold">{node.data.label}</h2>
          <p className="text-xs text-gray-500 uppercase">{node.data.nodeType}</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          ✕
        </button>
      </div>

      <div className="p-4">
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Node Name</label>
          <input
            type="text"
            value={node.data.label || ''}
            onChange={(e) => onUpdate({ label: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
          />
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <h3 className="text-sm font-medium mb-4">Configuration</h3>
          {renderConfigFields()}
        </div>
      </div>
    </div>
  )
}
