// GET /api/v1/pipelines/:id/versions - List pipeline versions
import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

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

    return NextResponse.json({
      versions: [
        {
          version: record.version || 1,
          createdAt: record.created_at,
          status: record.status,
          isCurrent: true,
        },
      ],
      current: record.version || 1,
    });
  } catch (error) {
    console.error('List pipeline versions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
