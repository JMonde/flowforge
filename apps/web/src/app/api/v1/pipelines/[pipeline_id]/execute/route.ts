// ============================================
// Execution API Routes
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

// Simulate execution in background
async function simulateExecution(runId: string, pipelineId: string) {
  // Initial delay
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Update to running
  await mockDb.update('pipeline_runs', runId, {
    status: 'running',
    metrics: {
      totalEvents: 1000,
      processedEvents: Math.floor(800 + Math.random() * 150),
      failedEvents: Math.floor(10 + Math.random() * 40),
      avgLatency: Math.floor(40 + Math.random() * 40),
      throughput: Math.floor(1000 + Math.random() * 500),
    },
  });

  // Update node executions
  const nodeExecs = await mockDb.findMany('node_executions', (r) => r.run_id === runId);
  for (const execRecord of nodeExecs) {
    await mockDb.update('node_executions', execRecord.id, {
      status: 'completed',
      started_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      duration_ms: Math.floor(100 + Math.random() * 400),
      metrics: {
        eventsProcessed: Math.floor(900 + Math.random() * 100),
        avgLatency: Math.floor(30 + Math.random() * 30),
      },
    });
  }

  // More processing
  await new Promise((resolve) => setTimeout(resolve, 3000));

  // Complete the run
  await mockDb.update('pipeline_runs', runId, {
    status: 'completed',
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
}

// POST /api/v1/pipelines/:pipeline_id/execute
export async function POST(
  request: NextRequest,
  { params }: { params: { pipeline_id: string } }
) {
  try {
    // Verify pipeline exists
    const pipeline = await mockDb.findOne('pipelines', (r) => r.id === params.pipeline_id);

    if (!pipeline) {
      return NextResponse.json(
        { error: 'Pipeline not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const triggerType = body?.triggerType || 'manual';

    // Create pipeline run
    const run = await mockDb.insert('pipeline_runs', {
      pipeline_id: pipeline.id,
      version: pipeline.version || 1,
      status: 'running',
      trigger_type: triggerType,
      started_at: new Date().toISOString(),
      metrics: {
        totalEvents: 0,
        processedEvents: 0,
        failedEvents: 0,
        avgLatency: 0,
        throughput: 0,
      },
    });

    // Create node executions
    const dagJson = pipeline.dag_json || {};
    const nodes = dagJson.nodes || [];

    for (const node of nodes) {
      await mockDb.insert('node_executions', {
        run_id: run.id,
        node_id: node.id,
        node_type: node.type,
        status: 'pending',
        metrics: {},
      });
    }

    // Simulate execution in background
    simulateExecution(run.id, pipeline.id);

    return NextResponse.json({
      id: run.id,
      pipelineId: run.pipeline_id,
      version: run.version,
      status: 'running',
      triggerType: run.trigger_type,
      startedAt: run.started_at,
      metrics: run.metrics,
    });
  } catch (error) {
    console.error('Execute pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
