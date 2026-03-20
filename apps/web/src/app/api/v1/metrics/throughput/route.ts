// ============================================
// Throughput Metrics API Route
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
      if (record.metric_name !== 'throughput') {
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
      metricName: 'throughput',
      value: r.metric_value,
      labels: { pipeline_id: r.pipeline_id || '' },
    }));

    // Sort by timestamp
    data.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

    const aggregations = data.length > 0
      ? {
          avg: data.reduce((sum, d) => sum + d.value, 0) / data.length,
          max: Math.max(...data.map((d) => d.value)),
          min: Math.min(...data.map((d) => d.value)),
        }
      : { avg: 0, max: 0, min: 0 };

    return NextResponse.json({
      data,
      aggregations,
    });
  } catch (error) {
    console.error('Get throughput metrics error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
