// ============================================
// Pipeline Runs API Routes
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

// GET /api/v1/pipelines/:pipeline_id/runs - List pipeline runs
export async function GET(
  request: NextRequest,
  { params }: { params: { pipeline_id: string } }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const runs = await mockDb.findMany(
      'pipeline_runs',
      (r) => r.pipeline_id === params.pipeline_id
    );

    // Sort by created_at descending and limit
    runs.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
    const limitedRuns = runs.slice(0, limit);

    const result = limitedRuns.map((run) => ({
      id: run.id,
      pipelineId: run.pipeline_id,
      version: run.version,
      status: run.status,
      triggerType: run.trigger_type,
      startedAt: run.started_at,
      completedAt: run.completed_at,
      errorMessage: run.error_message,
      metrics: run.metrics || {},
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('List pipeline runs error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
