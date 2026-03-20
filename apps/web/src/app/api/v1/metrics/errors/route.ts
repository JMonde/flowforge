// ============================================
// Error Metrics API Route
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const pipelineId = searchParams.get('pipeline_id');
    const startTime = searchParams.get('start_time');
    const endTime = searchParams.get('end_time');

    // Default time range: last hour
    const start = startTime ? new Date(startTime) : new Date(Date.now() - 3600000);
    const end = endTime ? new Date(endTime) : new Date();

    const records = await mockDb.findMany('metrics', (record) => {
      if (pipelineId && record.pipeline_id !== pipelineId) {
        return false;
      }
      if (record.metric_name !== 'error_rate') {
        return false;
      }
      const recordTime = record.timestamp ? new Date(record.timestamp) : null;
      if (recordTime && (recordTime < start || recordTime > end)) {
        return false;
      }
      return true;
    });

    const data = records.map((r) => ({
      timestamp: r.timestamp || new Date().toISOString(),
      metricName: 'error_rate',
      value: r.metric_value,
      labels: { pipeline_id: r.pipeline_id || '' },
    }));

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Get error metrics error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
