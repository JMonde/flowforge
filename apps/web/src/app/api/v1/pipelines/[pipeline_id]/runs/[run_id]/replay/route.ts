// ============================================
// Replay Pipeline Run API Routes
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

// Simulate replay execution
async function simulateReplay(runId: string, pipelineId: string) {
  await new Promise((resolve) => setTimeout(resolve, 3000));

  await mockDb.update('pipeline_runs', runId, {
    status: 'completed',
    completed_at: new Date().toISOString(),
    metrics: {
      replayedFrom: 'previous-run',
      eventsReplayed: 5000,
      duration: 3000,
    },
  });
}

// POST /api/v1/pipelines/:pipeline_id/runs/:run_id/replay
export async function POST(
  request: NextRequest,
  { params }: { params: { pipeline_id: string; run_id: string } }
) {
  try {
    // Verify run exists
    const run = await mockDb.findOne(
      'pipeline_runs',
      (r) => r.id === params.run_id && r.pipeline_id === params.pipeline_id
    );

    if (!run) {
      return NextResponse.json(
        { error: 'Run not found' },
        { status: 404 }
      );
    }

    const body = await request.json();

    // Create new run for replay
    const replayRun = await mockDb.insert('pipeline_runs', {
      pipeline_id: params.pipeline_id,
      version: run.version,
      status: 'replaying',
      trigger_type: 'manual',
      started_at: new Date().toISOString(),
      metrics: {
        replayedFrom: params.run_id,
        fromOffset: body?.fromOffset || null,
        fromTimestamp: body?.fromTimestamp || null,
      },
    });

    // Simulate replay in background
    simulateReplay(replayRun.id, params.pipeline_id);

    return NextResponse.json({
      id: replayRun.id,
      pipelineId: replayRun.pipeline_id,
      version: replayRun.version,
      status: 'replaying',
      triggerType: 'manual',
      startedAt: replayRun.started_at,
      metrics: replayRun.metrics,
    });
  } catch (error) {
    console.error('Replay pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
