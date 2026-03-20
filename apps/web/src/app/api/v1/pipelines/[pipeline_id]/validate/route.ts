// POST /api/v1/pipelines/:id/validate - Validate pipeline DAG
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

    const dagJson = record.dag_json || {};
    const nodes = dagJson.nodes || [];
    const edges = dagJson.edges || [];

    const errors: string[] = [];
    const warnings: string[] = [];

    const nodeIds = new Set(nodes.map((n: any) => n.id));

    // Check edge references
    for (const edge of edges) {
      if (!nodeIds.has(edge.source)) {
        errors.push(`Edge source '${edge.source}' not found in nodes`);
      }
      if (!nodeIds.has(edge.target)) {
        errors.push(`Edge target '${edge.target}' not found in nodes`);
      }
    }

    // Check for disconnected nodes
    const connectedNodes = new Set<string>();
    for (const edge of edges) {
      connectedNodes.add(edge.source);
      connectedNodes.add(edge.target);
    }

    for (const node of nodes) {
      if (!connectedNodes.has(node.id) && nodes.length > 1) {
        warnings.push(`Node '${node.id}' is not connected`);
      }
    }

    return NextResponse.json({
      valid: errors.length === 0,
      errors,
      warnings,
      nodeCount: nodes.length,
      edgeCount: edges.length,
    });
  } catch (error) {
    console.error('Validate pipeline error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
