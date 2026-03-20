// ============================================
// Single Pipeline Run API Routes
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

// GET /api/v1/pipelines/:pipeline_id/runs/:run_id - Get pipeline run details
export async function GET(
  request: NextRequest,
  { params }: { params: { pipeline_id: string; run_id: string } }
) {
  try {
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

    return NextResponse.json({
      id: run.id,
      pipelineId: run.pipeline_id,
      version: run.version,
      status: run.status,
      triggerType: run.trigger_type,
      startedAt: run.started_at,
      completedAt: run.completed_at,
      errorMessage: run.error_message,
      metrics: run.metrics || {},
    });
  } catch (error) {
    console.error('Get pipeline run error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
