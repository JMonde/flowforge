// GET /api/v1/auth/me
import { NextResponse } from 'next/server';

const MOCK_ENABLED = process.env.NEXT_PUBLIC_ENABLE_MOCKS !== 'false';

export async function GET() {
  try {
    if (!MOCK_ENABLED) {
      return NextResponse.json(
        { error: 'Auth not implemented in production mode' },
        { status: 501 }
      );
    }

    const user = {
      id: 'mock-user-1',
      email: 'demo@flowforge.dev',
      name: 'Demo User',
      role: 'admin',
    };

    return NextResponse.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
