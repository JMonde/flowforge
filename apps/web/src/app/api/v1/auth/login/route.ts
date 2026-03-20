// POST /api/v1/auth/login
import { NextRequest, NextResponse } from 'next/server';

const MOCK_ENABLED = process.env.NEXT_PUBLIC_ENABLE_MOCKS !== 'false';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!MOCK_ENABLED) {
      return NextResponse.json(
        { error: 'Login not implemented in production mode' },
        { status: 501 }
      );
    }

    // In mock mode, accept demo credentials or any credentials
    let user;
    if (email === 'demo@flowforge.dev' && password === 'demo123') {
      user = {
        id: 'mock-user-1',
        email: 'demo@flowforge.dev',
        name: 'Demo User',
        role: 'admin',
      };
    } else {
      user = {
        id: 'mock-user-1',
        email: email || 'demo@flowforge.dev',
        name: 'Demo User',
        role: 'user',
      };
    }

    const token = `mock-jwt-token-${new Date().toISOString()}`;

    return NextResponse.json({
      user,
      token,
      refreshToken: 'mock-refresh-token',
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
