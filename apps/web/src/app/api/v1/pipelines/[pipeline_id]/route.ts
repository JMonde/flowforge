// ============================================
// Pipeline Management API Routes - Single Pipeline
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

// Helper function to convert database record to Pipeline model
function convertToPipeline(record: any) {
  const dagData = record.dag_json || {};
  return {
    id: record.id,
    userId: record.user_id || 'mock-user',
    name: record.name,
    description: record.description,
    dag: dagData,
    status: record.status || 'draft',
    version: record.version || 1,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
    deployedAt: record.deployed_at,
    metadata: record.metadata || {},
  };
}

// GET /api/v1/pipelines/:id - Get pipeline by ID
export async function GET(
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

    return NextResponse.json(convertToPipeline(record));
  } catch (error) {
    console.error('Get pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/v1/pipelines/:id - Update pipeline
export async function PUT(
  request: NextRequest,
  { params }: { params: { pipeline_id: string } }
) {
  try {
    const existing = await mockDb.findOne('pipelines', (r) => r.id === params.pipeline_id);

    if (!existing) {
      return NextResponse.json(
        { error: 'Pipeline not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const updateData: any = {};

    if (body.name !== undefined) {
      updateData.name = body.name;
    }
    if (body.description !== undefined) {
      updateData.description = body.description;
    }
    if (body.dag !== undefined) {
      updateData.dag_json = body.dag;
      updateData.version = (existing.version || 1) + 1;
    }

    const record = await mockDb.update('pipelines', params.pipeline_id, updateData);

    if (!record) {
      return NextResponse.json(
        { error: 'Failed to update pipeline' },
        { status: 500 }
      );
    }

    return NextResponse.json(convertToPipeline(record));
  } catch (error) {
    console.error('Update pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/pipelines/:id - Delete pipeline
export async function DELETE(
  request: NextRequest,
  { params }: { params: { pipeline_id: string } }
) {
  try {
    const success = await mockDb.delete('pipelines', params.pipeline_id);

    if (!success) {
      return NextResponse.json(
        { error: 'Pipeline not found' },
        { status: 404 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Delete pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
