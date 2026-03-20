// ============================================
// Mock Database Implementation
// In-memory database with localStorage-like persistence for development/demo
// ============================================

import { promises as fs } from 'fs';
import path from 'path';

export interface MockDbTable {
  [key: string]: any;
}

export interface MockDbData {
  users: MockDbTable[];
  pipelines: MockDbTable[];
  pipeline_versions: MockDbTable[];
  pipeline_runs: MockDbTable[];
  node_executions: MockDbTable[];
  events: MockDbTable[];
  metrics: MockDbTable[];
  logs: MockDbTable[];
  node_templates: MockDbTable[];
  api_keys: MockDbTable[];
}

class MockDatabase {
  private data: MockDbData = {
    users: [],
    pipelines: [],
    pipeline_versions: [],
    pipeline_runs: [],
    node_executions: [],
    events: [],
    metrics: [],
    logs: [],
    node_templates: [],
    api_keys: [],
  };

  private lock = false;
  private persistPath: string;

  constructor() {
    this.persistPath = path.join(process.cwd(), '.mock-db.json');
  }

  async init(): Promise<void> {
    await this.load();
  }

  private async load(): Promise<void> {
    try {
      const data = await fs.readFile(this.persistPath, 'utf-8');
      this.data = JSON.parse(data);
    } catch (error: any) {
      if (error.code !== 'ENOENT') {
        console.warn(`⚠️  Failed to load mock DB: ${error.message}`);
      }
    }
  }

  private async save(): Promise<void> {
    try {
      await fs.writeFile(this.persistPath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error: any) {
      console.warn(`⚠️  Failed to save mock DB: ${error.message}`);
    }
  }

  private generateId(): string {
    return `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private getTimestamp(): string {
    return new Date().toISOString();
  }

  async insert(table: keyof MockDbData, data: MockDbTable): Promise<MockDbTable> {
    while (this.lock) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    this.lock = true;

    try {
      const record = {
        ...data,
        id: data.id || this.generateId(),
        created_at: data.created_at || this.getTimestamp(),
        updated_at: data.updated_at || this.getTimestamp(),
      };

      this.data[table].push(record);
      await this.save();
      return record;
    } finally {
      this.lock = false;
    }
  }

  async findOne(
    table: keyof MockDbData,
    filterFunc?: (record: MockDbTable) => boolean
  ): Promise<MockDbTable | null> {
    const records = this.data[table] || [];
    const filtered = filterFunc ? records.filter(filterFunc) : records;
    return filtered[0] || null;
  }

  async findMany(
    table: keyof MockDbData,
    filterFunc?: (record: MockDbTable) => boolean
  ): Promise<MockDbTable[]> {
    const records = this.data[table] || [];
    if (filterFunc) {
      return records.filter(filterFunc);
    }
    return records;
  }

  async update(
    table: keyof MockDbData,
    recordId: string,
    data: MockDbTable
  ): Promise<MockDbTable | null> {
    while (this.lock) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    this.lock = true;

    try {
      const records = this.data[table];
      const index = records.findIndex((r) => r.id === recordId);

      if (index === -1) {
        return null;
      }

      const updated = {
        ...records[index],
        ...data,
        updated_at: this.getTimestamp(),
      };

      records[index] = updated;
      await this.save();
      return updated;
    } finally {
      this.lock = false;
    }
  }

  async delete(table: keyof MockDbData, recordId: string): Promise<boolean> {
    while (this.lock) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    this.lock = true;

    try {
      const records = this.data[table];
      const index = records.findIndex((r) => r.id === recordId);

      if (index === -1) {
        return false;
      }

      records.splice(index, 1);
      await this.save();
      return true;
    } finally {
      this.lock = false;
    }
  }

  async count(table: keyof MockDbData): Promise<number> {
    return this.data[table]?.length || 0;
  }

  async clear(): Promise<void> {
    this.data = {
      users: [],
      pipelines: [],
      pipeline_versions: [],
      pipeline_runs: [],
      node_executions: [],
      events: [],
      metrics: [],
      logs: [],
      node_templates: [],
      api_keys: [],
    };
    await this.save();
  }
}

// Global mock database instance
export const mockDb = new MockDatabase();

export async function initMockDb(): Promise<void> {
  await mockDb.init();
}

export function getMockDb(): MockDatabase {
  return mockDb;
}
