'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { ThroughputChart } from '@/components/observability/ThroughputChart'
import { LatencyChart } from '@/components/observability/LatencyChart'
import { LogViewer } from '@/components/observability/LogViewer'
import { MetricsPanel } from '@/components/observability/MetricsPanel'

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const pipelineId = searchParams.get('pipelineId')
  
  const [selectedRun, setSelectedRun] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('1h')
  const [refreshInterval, setRefreshInterval] = useState(5000)

  // Mock metrics data
  const [metrics, setMetrics] = useState({
    throughput: 1250,
    latency: 45,
    errorRate: 0.02,
    eventsProcessed: 56250,
    activeNodes: 5,
  })

  useEffect(() => {
    // Simulate real-time metrics updates
    const interval = setInterval(() => {
      setMetrics(prev => ({
        throughput: prev.throughput + Math.floor(Math.random() * 100) - 50,
        latency: Math.max(20, prev.latency + Math.floor(Math.random() * 10) - 5),
        errorRate: Math.max(0, prev.errorRate + (Math.random() * 0.01 - 0.005)),
        eventsProcessed: prev.eventsProcessed + Math.floor(Math.random() * 100),
        activeNodes: prev.activeNodes,
      }))
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [refreshInterval])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header title="Observability Dashboard" />
      
      <main className="container mx-auto px-4 py-8">
        {/* Controls */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex gap-4">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2"
            >
              <option value="1h">Last 1 hour</option>
              <option value="6h">Last 6 hours</option>
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
            </select>
            
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2"
            >
              <option value={5000}>Refresh: 5s</option>
              <option value={10000}>Refresh: 10s</option>
              <option value={30000}>Refresh: 30s</option>
              <option value={0}>Refresh: Off</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Live</span>
          </div>
        </div>

        {/* Metrics Cards */}
        <MetricsPanel metrics={metrics} />

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <ThroughputChart timeRange={timeRange} />
          <LatencyChart timeRange={timeRange} />
        </div>

        {/* Logs */}
        <LogViewer pipelineId={pipelineId} />
      </main>
    </div>
  )
}
