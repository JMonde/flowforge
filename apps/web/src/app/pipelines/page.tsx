'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { StatusBadge } from '@/components/ui/StatusBadge'

interface Pipeline {
  id: string
  name: string
  description: string
  status: string
  version: number
  nodeCount: number
  lastRun?: string
  metrics?: {
    throughput: number
    latency: number
    errorRate: number
  }
}

// Mock data for demo
const MOCK_PIPELINES: Pipeline[] = [
  {
    id: '1',
    name: 'Real-Time Analytics Dashboard',
    description: 'Process user events and display real-time metrics',
    status: 'deployed',
    version: 1,
    nodeCount: 5,
    lastRun: new Date().toISOString(),
    metrics: {
      throughput: 1250,
      latency: 45,
      errorRate: 0.02,
    },
  },
  {
    id: '2',
    name: 'ETL Batch Processing',
    description: 'Extract from PostgreSQL, transform, load to S3',
    status: 'stopped',
    version: 2,
    nodeCount: 8,
    lastRun: new Date(Date.now() - 86400000).toISOString(),
    metrics: {
      throughput: 5000,
      latency: 120,
      errorRate: 0.001,
    },
  },
  {
    id: '3',
    name: 'Event Processing Pipeline',
    description: 'Process webhook events and route to multiple sinks',
    status: 'running',
    version: 1,
    nodeCount: 6,
    lastRun: new Date().toISOString(),
    metrics: {
      throughput: 800,
      latency: 30,
      errorRate: 0.05,
    },
  },
]

export default function PipelinesPage() {
  const [pipelines, setPipelines] = useState<Pipeline[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    // In mock mode, use mock data
    const loadPipelines = async () => {
      setLoading(false)
      setPipelines(MOCK_PIPELINES)
    }
    loadPipelines()
  }, [])

  const filteredPipelines = filter === 'all' 
    ? pipelines 
    : pipelines.filter(p => p.status === filter)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header title="Pipelines" />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Pipelines</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage and monitor your data pipelines
            </p>
          </div>
          <Link
            href="/builder"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            + New Pipeline
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          {['all', 'deployed', 'running', 'stopped', 'draft', 'error'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Pipeline Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 animate-pulse">
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-4"></div>
                <div className="flex gap-2">
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded flex-1"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded flex-1"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredPipelines.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-semibold mb-2">No pipelines found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create your first pipeline to get started
            </p>
            <Link
              href="/builder"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-block"
            >
              Create Pipeline
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPipelines.map((pipeline) => (
              <div
                key={pipeline.id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-200 dark:border-gray-700"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold">{pipeline.name}</h3>
                  <StatusBadge status={pipeline.status} />
                </div>
                
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                  {pipeline.description}
                </p>

                {/* Metrics */}
                {pipeline.metrics && (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <div className="text-lg font-bold text-blue-600">
                        {pipeline.metrics.throughput}
                      </div>
                      <div className="text-xs text-gray-500">events/s</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <div className="text-lg font-bold text-green-600">
                        {pipeline.metrics.latency}ms
                      </div>
                      <div className="text-xs text-gray-500">latency</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <div className="text-lg font-bold text-red-600">
                        {(pipeline.metrics.errorRate * 100).toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">errors</div>
                    </div>
                  </div>
                )}

                {/* Info */}
                <div className="flex justify-between text-sm text-gray-500 mb-4">
                  <span>v{pipeline.version}</span>
                  <span>{pipeline.nodeCount} nodes</span>
                  {pipeline.lastRun && (
                    <span>
                      Last run: {new Date(pipeline.lastRun).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link
                    href={`/builder?id=${pipeline.id}`}
                    className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 rounded-lg font-medium transition-colors text-center"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/dashboard?pipelineId=${pipeline.id}`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors text-center"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
