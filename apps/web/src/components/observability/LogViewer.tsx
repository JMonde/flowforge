'use client'

import { useState, useEffect } from 'react'

interface LogEntry {
  id: string
  level: string
  message: string
  timestamp: string
  nodeId?: string
}

interface LogViewerProps {
  pipelineId?: string | null
}

// Mock log data
const generateMockLogs = (): LogEntry[] => {
  const levels = ['info', 'info', 'info', 'warn', 'error']
  const messages = [
    'Pipeline started successfully',
    'Processing batch of 1000 events',
    'Node transform completed in 45ms',
    'Connection pool initialized',
    'Schema validation passed',
    'Warning: High memory usage detected',
    'Error: Failed to connect to external API, retrying...',
    'Retry successful after 2 attempts',
    'Batch committed to sink',
    'Pipeline run completed successfully',
  ]

  return Array.from({ length: 20 }, (_, i) => ({
    id: `log-${i}`,
    level: levels[Math.floor(Math.random() * levels.length)],
    message: messages[Math.floor(Math.random() * messages.length)],
    timestamp: new Date(Date.now() - i * 60000).toISOString(),
    nodeId: i % 3 === 0 ? 'transform_1' : undefined,
  }))
}

const levelStyles: Record<string, string> = {
  info: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
  warn: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20',
  error: 'text-red-600 bg-red-50 dark:bg-red-900/20',
  debug: 'text-gray-600 bg-gray-50 dark:bg-gray-900/20',
}

export function LogViewer({ pipelineId }: LogViewerProps) {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [filter, setFilter] = useState<string>('all')
  const [autoScroll, setAutoScroll] = useState(true)

  useEffect(() => {
    // Load initial logs
    setLogs(generateMockLogs())

    // Simulate real-time log streaming
    const interval = setInterval(() => {
      const newLog: LogEntry = {
        id: `log-${Date.now()}`,
        level: ['info', 'info', 'warn'][Math.floor(Math.random() * 3)],
        message: [
          'Processing event batch...',
          'Metrics updated',
          'Heartbeat received',
          'Checkpoint saved',
        ][Math.floor(Math.random() * 4)],
        timestamp: new Date().toISOString(),
      }
      setLogs((prev) => [newLog, ...prev.slice(0, 99)])
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const filteredLogs = filter === 'all' ? logs : logs.filter((log) => log.level === filter)

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h3 className="text-lg font-semibold">Logs</h3>
        <div className="flex gap-2">
          {['all', 'info', 'warn', 'error'].map((level) => (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                filter === level
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              autoScroll
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            Auto-scroll: {autoScroll ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <div className="h-96 overflow-y-auto font-mono text-sm">
        {filteredLogs.map((log) => (
          <div
            key={log.id}
            className={`px-4 py-2 border-b border-gray-100 dark:border-gray-700 ${
              levelStyles[log.level] || levelStyles.info
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
              <span className="uppercase font-bold text-xs">{log.level}</span>
              {log.nodeId && (
                <span className="text-xs bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded">
                  {log.nodeId}
                </span>
              )}
              <span className="flex-1">{log.message}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
