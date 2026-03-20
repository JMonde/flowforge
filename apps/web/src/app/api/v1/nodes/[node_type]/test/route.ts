// POST /api/v1/nodes/:type/test - Test node configuration
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: { node_type: string } }
) {
  try {
    const nodeType = params.node_type;

    // In mock mode, return success with sample output based on node type
    let outputData: Record<string, any>;

    if (nodeType.endsWith('_source')) {
      outputData = { sample: 'data', status: 'success' };
    } else if (nodeType.endsWith('_transform')) {
      outputData = { transformed: true, status: 'success' };
    } else if (nodeType.endsWith('_sink')) {
      outputData = { written: true, status: 'success' };
    } else {
      outputData = { status: 'success' };
    }

    return NextResponse.json({
      success: true,
      outputData,
    });
  } catch (error) {
    console.error('Test node config error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
