// POST /api/v1/auth/register
import { NextRequest, NextResponse } from 'next/server';

const MOCK_ENABLED = process.env.NEXT_PUBLIC_ENABLE_MOCKS !== 'false';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name } = body;

    if (!MOCK_ENABLED) {
      return NextResponse.json(
        { error: 'Registration not implemented in production mode' },
        { status: 501 }
      );
    }

    const user = {
      id: 'mock-user-1',
      email: email || 'demo@flowforge.dev',
      name: name || 'Demo User',
      role: 'user',
    };

    const token = `mock-jwt-token-${new Date().toISOString()}`;

    return NextResponse.json({
      user,
      token,
      refreshToken: 'mock-refresh-token',
    });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
