// ============================================
// Next.js Instrumentation File
// Runs on server startup
// ============================================

import { initMockDb } from '@/lib/mock-db';
import { seedData } from '@/lib/seed';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Initialize mock database
    await initMockDb();

    // Seed sample data if enabled
    if (process.env.NEXT_PUBLIC_ENABLE_MOCKS !== 'false' && process.env.SEED_DATA !== 'false') {
      await seedData();
    }

    console.log('✅ FlowForge API initialized');
    console.log(`   Mock DB: ${process.env.NEXT_PUBLIC_ENABLE_MOCKS !== 'false' ? 'enabled' : 'disabled'}`);
    console.log(`   Mock Auth: ${process.env.NEXT_PUBLIC_ENABLE_MOCKS !== 'false' ? 'enabled' : 'disabled'}`);
  }
}
