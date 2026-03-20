// POST /api/v1/pipelines/:id/deploy - Deploy pipeline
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

    const body = await request.json();
    const updateData: any = {
      status: 'deployed',
      deployed_at: new Date().toISOString(),
    };

    if (body?.version) {
      updateData.version = body.version;
    }

    const updated = await mockDb.update('pipelines', params.pipeline_id, updateData);

    if (!updated) {
      return NextResponse.json(
        { error: 'Failed to deploy pipeline' },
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
      message: 'Pipeline deployed successfully (mock mode)',
    });
  } catch (error) {
    console.error('Deploy pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
