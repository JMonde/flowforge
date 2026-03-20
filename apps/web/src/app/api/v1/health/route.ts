// ============================================
// Health Check API Route
// ============================================

import { NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

export async function GET() {
  try {
    const activePipelines = await mockDb.count('pipelines');
    const allRuns = await mockDb.findMany('pipeline_runs');
    const activeRuns = allRuns.filter((r) => r.status === 'running').length;

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        api: 'healthy',
        workers: 'healthy',
        kafka: 'healthy',
        database: 'healthy',
      },
      metrics: {
        activePipelines,
        activeRuns,
        eventsPerSecond: 1250,
      },
    });
  } catch (error) {
    console.error('Get health error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
