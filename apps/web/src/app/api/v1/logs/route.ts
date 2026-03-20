// ============================================
// Logs API Route
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const pipelineId = searchParams.get('pipeline_id');
    const level = searchParams.get('level');
    const limit = parseInt(searchParams.get('limit') || '100', 10);

    const records = await mockDb.findMany('logs', (record) => {
      if (pipelineId && record.pipeline_id !== pipelineId) {
        return false;
      }
      if (level && record.level !== level) {
        return false;
      }
      return true;
    });

    // Sort by timestamp descending
    records.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
    const limitedRecords = records.slice(0, limit);

    const logs = limitedRecords.map((r) => ({
      id: r.id,
      pipelineId: r.pipeline_id,
      nodeId: r.node_id,
      runId: r.run_id,
      level: r.level,
      message: r.message,
      context: r.context || {},
      timestamp: r.timestamp || new Date().toISOString(),
    }));

    return NextResponse.json({
      logs,
      total: records.length,
      hasMore: records.length === limit,
    });
  } catch (error) {
    console.error('Get logs error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
