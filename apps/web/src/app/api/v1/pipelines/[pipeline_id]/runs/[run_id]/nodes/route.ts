// ============================================
// Node Executions API Routes
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

// GET /api/v1/pipelines/:pipeline_id/runs/:run_id/nodes - List node executions
export async function GET(
  request: NextRequest,
  { params }: { params: { pipeline_id: string; run_id: string } }
) {
  try {
    const execs = await mockDb.findMany(
      'node_executions',
      (r) => r.run_id === params.run_id
    );

    const result = execs.map((execRecord) => ({
      id: execRecord.id,
      runId: execRecord.run_id,
      nodeId: execRecord.node_id,
      nodeType: execRecord.node_type,
      status: execRecord.status,
      inputData: execRecord.input_data,
      outputData: execRecord.output_data,
      errorMessage: execRecord.error_message,
      retryCount: execRecord.retry_count || 0,
      startedAt: execRecord.started_at,
      completedAt: execRecord.completed_at,
      durationMs: execRecord.duration_ms,
      metrics: execRecord.metrics || {},
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('List node executions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
