'use client'

interface MetricsPanelProps {
  metrics: {
    throughput: number
    latency: number
    errorRate: number
    eventsProcessed: number
    activeNodes: number
  }
}

export function MetricsPanel({ metrics }: MetricsPanelProps) {
  return (
    <div className="grid md:grid-cols-5 gap-4 mb-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Throughput</div>
        <div className="text-3xl font-bold text-blue-600">{metrics.throughput.toLocaleString()}</div>
        <div className="text-xs text-gray-500 mt-1">events/second</div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Latency (P99)</div>
        <div className="text-3xl font-bold text-green-600">{metrics.latency}ms</div>
        <div className="text-xs text-gray-500 mt-1">average</div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Error Rate</div>
        <div className="text-3xl font-bold text-red-600">{(metrics.errorRate * 100).toFixed(2)}%</div>
        <div className="text-xs text-gray-500 mt-1">of total events</div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Processed</div>
        <div className="text-3xl font-bold text-purple-600">{metrics.eventsProcessed.toLocaleString()}</div>
        <div className="text-xs text-gray-500 mt-1">total events</div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Active Nodes</div>
        <div className="text-3xl font-bold text-orange-600">{metrics.activeNodes}</div>
        <div className="text-xs text-gray-500 mt-1">in pipeline</div>
      </div>
    </div>
  )
}
