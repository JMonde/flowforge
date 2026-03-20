// ============================================
// Pipeline Management API Routes
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

// GET /api/v1/pipelines - List all pipelines
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '100', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    const records = await mockDb.findMany('pipelines', (record) => {
      if (status && record.status !== status) {
        return false;
      }
      return true;
    });

    const pipelines = records.slice(offset, offset + limit).map((record) => {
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
    });

    return NextResponse.json({
      pipelines,
      total: records.length,
    });
  } catch (error) {
    console.error('List pipelines error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/v1/pipelines - Create a new pipeline
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, dag } = body;

    const data = {
      user_id: 'mock-user-1',
      name,
      description,
      dag_json: dag,
      status: 'draft',
      version: 1,
      metadata: {},
    };

    const record = await mockDb.insert('pipelines', data);

    const pipeline = {
      id: record.id,
      userId: record.user_id,
      name: record.name,
      description: record.description,
      dag: record.dag_json,
      status: record.status,
      version: record.version,
      createdAt: record.created_at,
      updatedAt: record.updated_at,
      deployedAt: record.deployed_at,
      metadata: record.metadata,
    };

    return NextResponse.json(pipeline, { status: 201 });
  } catch (error) {
    console.error('Create pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
