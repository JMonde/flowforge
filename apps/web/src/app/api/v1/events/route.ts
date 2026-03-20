// ============================================
// Events API Route
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const pipelineId = searchParams.get('pipeline_id') || '';
    const limit = parseInt(searchParams.get('limit') || '100', 10);
    const offset = searchParams.get('offset');

    const records = await mockDb.findMany('events', (record) => {
      if (pipelineId && record.pipeline_id !== pipelineId) {
        return false;
      }
      return true;
    });

    // Sort by offset
    records.sort((a, b) => (a.offset || 0) - (b.offset || 0));
    const limitedRecords = offset
      ? records.slice(parseInt(offset, 10), parseInt(offset, 10) + limit)
      : records.slice(0, limit);

    const events = limitedRecords.map((r) => ({
      id: r.id,
      pipelineId: r.pipeline_id,
      runId: r.run_id,
      nodeId: r.node_id,
      eventType: r.event_type,
      payload: r.payload,
      metadata: r.metadata || {},
      offset: r.offset,
      topic: r.topic,
      createdAt: r.created_at || new Date().toISOString(),
    }));

    return NextResponse.json(events);
  } catch (error) {
    console.error('Get events error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
