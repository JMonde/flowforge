// POST /api/v1/pipelines/:id/stop - Stop running pipeline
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

    const updated = await mockDb.update('pipelines', params.pipeline_id, {
      status: 'stopped',
    });

    if (!updated) {
      return NextResponse.json(
        { error: 'Failed to stop pipeline' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      pipeline: {
        id: updated.id,
        userId: updated.user_id,
        name: updated.name,
        description: updated.description,
        dag: updated.dag_json,
        status: updated.status,
        version: updated.version,
        createdAt: updated.created_at,
        updatedAt: updated.updated_at,
        deployedAt: updated.deployed_at,
        metadata: updated.metadata,
      },
    });
  } catch (error) {
    console.error('Stop pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
