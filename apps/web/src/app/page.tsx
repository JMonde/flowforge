import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            FlowForge
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Visual Streaming Data Pipeline Builder
          </p>
          <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Build, deploy, and monitor real-time data pipelines through an intuitive drag-and-drop interface.
            No Kafka expertise required.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Builder Card */}
          <Link href="/builder" className="group">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700 hover:border-blue-500">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-blue-600 transition-colors">
                Pipeline Builder
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Drag-and-drop interface to create streaming pipelines visually. Connect nodes, configure transforms, and deploy instantly.
              </p>
            </div>
          </Link>

          {/* Dashboard Card */}
          <Link href="/dashboard" className="group">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700 hover:border-purple-500">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-purple-600 transition-colors">
                Observability
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Real-time metrics, logs, and tracing. Monitor throughput, latency, and errors across all your pipelines.
              </p>
            </div>
          </Link>

          {/* Pipelines Card */}
          <Link href="/pipelines" className="group">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700 hover:border-green-500">
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-green-600 transition-colors">
                Pipelines
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Manage all your pipelines in one place. View status, trigger executions, and replay events from history.
              </p>
            </div>
          </Link>
        </div>

        {/* Features Section */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Key Features</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✓</span>
              <div>
                <h4 className="font-semibold">Visual Pipeline Builder</h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Drag-and-drop nodes, connect with edges, configure in real-time</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✓</span>
              <div>
                <h4 className="font-semibold">Real-Time Execution</h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Kafka/Redpanda backbone with mock mode for demo</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✓</span>
              <div>
                <h4 className="font-semibold">Event Replay</h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Time-travel debugging with configurable offsets</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✓</span>
              <div>
                <h4 className="font-semibold">Production Observability</h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Metrics, logs, and tracing built-in</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✓</span>
              <div>
                <h4 className="font-semibold">Python Transforms</h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Write custom processing logic in Python</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-500 text-xl">✓</span>
              <div>
                <h4 className="font-semibold">Docker Ready</h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Deploy anywhere with Docker Compose or Kubernetes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mock Mode Indicator */}
        <div className="mt-12 text-center">
          <div className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-4 py-2 rounded-full text-sm">
            🟢 Running in Mock Mode (Demo)
          </div>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            All features work with in-memory mocks. Switch to production mode with Docker Compose.
          </p>
        </div>
      </div>
    </main>
  )
}
