// ============================================
// Seed Data for Mock Database
// ============================================

import { mockDb } from './mock-db';

export async function seedData(): Promise<void> {
  console.log('🌱 Seeding sample data...');

  // Check if data already exists
  const existingPipelines = await mockDb.findMany('pipelines');
  if (existingPipelines.length > 0) {
    console.log('✅ Sample data already exists, skipping seed');
    return;
  }

  // Seed demo user
  await mockDb.insert('users', {
    id: 'mock-user-1',
    email: 'demo@flowforge.dev',
    name: 'Demo User',
    role: 'admin',
  });

  // Seed sample pipelines
  const samplePipeline = await mockDb.insert('pipelines', {
    user_id: 'mock-user-1',
    name: 'Event Processing Pipeline',
    description: 'A sample pipeline for processing streaming events',
    dag_json: {
      nodes: [
        {
          id: 'kafka-source-1',
          type: 'kafka_source',
          position: { x: 100, y: 100 },
          config: {
            brokers: ['localhost:9092'],
            topic: 'events-input',
            consumerGroup: 'flowforge-consumer',
            autoOffsetReset: 'earliest',
          },
        },
        {
          id: 'python-transform-1',
          type: 'python_transform',
          position: { x: 400, y: 100 },
          config: {
            code: 'def transform(event):\n    event["processed"] = True\n    event["timestamp"] = datetime.utcnow().isoformat()\n    return event',
            language: 'python',
          },
        },
        {
          id: 'filter-transform-1',
          type: 'filter_transform',
          position: { x: 700, y: 100 },
          config: {
            condition: 'event.value > 100',
            action: 'keep',
          },
        },
        {
          id: 'kafka-sink-1',
          type: 'kafka_sink',
          position: { x: 1000, y: 100 },
          config: {
            brokers: ['localhost:9092'],
            topic: 'events-output',
            compressionType: 'none',
          },
        },
      ],
      edges: [
        {
          id: 'edge-1',
          source: 'kafka-source-1',
          target: 'python-transform-1',
        },
        {
          id: 'edge-2',
          source: 'python-transform-1',
          target: 'filter-transform-1',
        },
        {
          id: 'edge-3',
          source: 'filter-transform-1',
          target: 'kafka-sink-1',
        },
      ],
    },
    status: 'deployed',
    version: 1,
    metadata: {
      category: 'streaming',
      tags: ['kafka', 'transform', 'sample'],
    },
  });

  // Seed sample pipeline run
  await mockDb.insert('pipeline_runs', {
    pipeline_id: samplePipeline.id,
    version: 1,
    status: 'completed',
    trigger_type: 'manual',
    started_at: new Date().toISOString(),
    completed_at: new Date().toISOString(),
    metrics: {
      totalEvents: 5000,
      processedEvents: 4950,
      failedEvents: 50,
      avgLatency: 45,
      throughput: 1250,
      duration: 5000,
    },
  });

  // Seed sample logs
  await mockDb.insert('logs', {
    pipeline_id: samplePipeline.id,
    level: 'info',
    message: 'Pipeline execution started',
    context: { userId: 'mock-user-1' },
    timestamp: new Date().toISOString(),
  });

  await mockDb.insert('logs', {
    pipeline_id: samplePipeline.id,
    level: 'info',
    message: 'Processing 5000 events',
    context: { eventCount: 5000 },
    timestamp: new Date().toISOString(),
  });

  await mockDb.insert('logs', {
    pipeline_id: samplePipeline.id,
    level: 'info',
    message: 'Pipeline execution completed successfully',
    context: { processedCount: 4950, failedCount: 50 },
    timestamp: new Date().toISOString(),
  });

  // Seed sample metrics
  const now = new Date();
  for (let i = 0; i < 10; i++) {
    const timestamp = new Date(now.getTime() - i * 60000).toISOString();

    await mockDb.insert('metrics', {
      pipeline_id: samplePipeline.id,
      metric_name: 'throughput',
      metric_value: 1200 + Math.random() * 100,
      labels: { pipeline_id: samplePipeline.id },
      timestamp,
    });

    await mockDb.insert('metrics', {
      pipeline_id: samplePipeline.id,
      metric_name: 'latency_p99',
      metric_value: 40 + Math.random() * 20,
      labels: { pipeline_id: samplePipeline.id },
      timestamp,
    });

    await mockDb.insert('metrics', {
      pipeline_id: samplePipeline.id,
      metric_name: 'error_rate',
      metric_value: Math.random() * 2,
      labels: { pipeline_id: samplePipeline.id },
      timestamp,
    });
  }

  console.log('✅ Sample data seeded successfully');
}
