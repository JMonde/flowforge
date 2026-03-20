// ============================================
// Authentication API Routes (Mock Mode)
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/mock-db';

const MOCK_ENABLED = process.env.NEXT_PUBLIC_ENABLE_MOCKS !== 'false';

// Mock user database
const MOCK_USERS: Record<string, any> = {
  'demo@flowforge.dev': {
    id: 'mock-user-1',
    email: 'demo@flowforge.dev',
    name: 'Demo User',
    role: 'admin',
    password: 'demo123',
  },
};

// POST /api/v1/auth/register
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

    // In mock mode, just return the demo user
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

// POST /api/v1/auth/login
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
      // Accept any credentials in dev mode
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

// GET /api/v1/auth/me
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

// POST /api/v1/auth/logout
export async function POST() {
  try {
    // In mock mode, just return success
    return NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
