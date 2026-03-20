// POST /api/v1/pipelines/:id/compile - Compile pipeline to executable JSON
import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

export async function POST(
  request: NextRequest,
  { params }: { params: { pipeline_id: string } }
) {
  try {
    const record = await mockDb.findOne('pipelines', (r) => r.id === params.pipeline_id);

    if (!record) {
      return NextResponse.json(
        { error: 'Pipeline not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      pipelineId: record.id,
      version: record.version || 1,
      executable: record.dag_json || {},
      metadata: {
        compiledAt: new Date().toISOString(),
        status: 'ready',
      },
    });
  } catch (error) {
    console.error('Compile pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
