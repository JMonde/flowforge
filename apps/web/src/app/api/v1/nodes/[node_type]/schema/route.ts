// GET /api/v1/nodes/:type/schema - Get configuration schema for a node type
import { NextRequest, NextResponse } from 'next/server';

const NODE_TYPES: Array<{
  type: string;
  category: string;
  label: string;
  description: string;
  icon: string;
  configSchema: Record<string, any>;
}> = [
  // Sources
  {
    type: 'api_source',
    category: 'source',
    label: 'API Source',
    description: 'Fetch data from REST APIs',
    icon: '🌐',
    configSchema: {
      endpoint: { type: 'string', required: true },
      method: { type: 'string', enum: ['GET', 'POST', 'PUT', 'DELETE'] },
      headers: { type: 'object' },
      pollInterval: { type: 'number', default: 5000 },
    },
  },
  {
    type: 'kafka_source',
    category: 'source',
    label: 'Kafka Source',
    description: 'Consume messages from Kafka topic',
    icon: '📥',
    configSchema: {
      brokers: { type: 'array', required: true },
      topic: { type: 'string', required: true },
      consumerGroup: { type: 'string' },
      autoOffsetReset: { type: 'string', enum: ['earliest', 'latest'], default: 'earliest' },
    },
  },
  {
    type: 'db_source',
    category: 'source',
    label: 'Database Source',
    description: 'Query data from database',
    icon: '🗄️',
    configSchema: {
      connectionString: { type: 'string', required: true },
      query: { type: 'string', required: true },
      pollInterval: { type: 'number', default: 10000 },
    },
  },
  {
    type: 'webhook_source',
    category: 'source',
    label: 'Webhook Source',
    description: 'Receive webhook events',
    icon: '🪝',
    configSchema: {
      path: { type: 'string', required: true },
      method: { type: 'string', default: 'POST' },
      secret: { type: 'string' },
    },
  },
  {
    type: 'python_transform',
    category: 'transform',
    label: 'Python Transform',
    description: 'Transform data with Python code',
    icon: '🐍',
    configSchema: {
      code: { type: 'string', required: true },
      language: { type: 'string', default: 'python' },
      dependencies: { type: 'array' },
    },
  },
  {
    type: 'sql_transform',
    category: 'transform',
    label: 'SQL Transform',
    description: 'Transform data with SQL queries',
    icon: '📊',
    configSchema: {
      query: { type: 'string', required: true },
      dialect: { type: 'string', default: 'postgres' },
    },
  },
  {
    type: 'filter_transform',
    category: 'transform',
    label: 'Filter',
    description: 'Filter events based on conditions',
    icon: '🔍',
    configSchema: {
      condition: { type: 'string', required: true },
      action: { type: 'string', enum: ['keep', 'drop'], default: 'keep' },
    },
  },
  {
    type: 'aggregate_transform',
    category: 'transform',
    label: 'Aggregate',
    description: 'Aggregate events over time windows',
    icon: '📈',
    configSchema: {
      window: { type: 'string', required: true },
      groupBy: { type: 'array' },
      aggregations: { type: 'array', required: true },
    },
  },
  {
    type: 'kafka_sink',
    category: 'sink',
    label: 'Kafka Sink',
    description: 'Produce messages to Kafka topic',
    icon: '📤',
    configSchema: {
      brokers: { type: 'array', required: true },
      topic: { type: 'string', required: true },
      compressionType: { type: 'string', enum: ['none', 'gzip', 'snappy', 'lz4'], default: 'none' },
    },
  },
  {
    type: 'db_sink',
    category: 'sink',
    label: 'Database Sink',
    description: 'Write data to database',
    icon: '💾',
    configSchema: {
      connectionString: { type: 'string', required: true },
      tableName: { type: 'string', required: true },
      format: { type: 'string', enum: ['json', 'parquet', 'csv'], default: 'json' },
      batchSize: { type: 'number', default: 100 },
    },
  },
  {
    type: 's3_sink',
    category: 'sink',
    label: 'S3 Sink',
    description: 'Write data to S3 bucket',
    icon: '🪣',
    configSchema: {
      bucket: { type: 'string', required: true },
      path: { type: 'string', required: true },
      format: { type: 'string', enum: ['json', 'parquet', 'csv'], default: 'json' },
      compression: { type: 'string', enum: ['none', 'gzip', 'snappy'], default: 'none' },
    },
  },
  {
    type: 'api_sink',
    category: 'sink',
    label: 'API Sink',
    description: 'Send data to external API',
    icon: '🔗',
    configSchema: {
      endpoint: { type: 'string', required: true },
      method: { type: 'string', default: 'POST' },
      headers: { type: 'object' },
      batchSize: { type: 'number', default: 50 },
    },
  },
  {
    type: 'custom',
    category: 'custom',
    label: 'Custom Node',
    description: 'User-defined custom node',
    icon: '⚙️',
    configSchema: {},
  },
];

export async function GET(
  request: NextRequest,
  { params }: { params: { node_type: string } }
) {
  try {
    const nodeType = NODE_TYPES.find((n) => n.type === params.node_type);

    if (!nodeType) {
      return NextResponse.json(
        { error: 'Node type not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      type: nodeType.type,
      category: nodeType.category,
      label: nodeType.label,
      description: nodeType.description,
      icon: nodeType.icon,
      configSchema: nodeType.configSchema,
    });
  } catch (error) {
    console.error('Get node schema error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
