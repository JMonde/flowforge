// ============================================
// FlowForge TypeScript Types
// ============================================

// ============================================
// Enums
// ============================================

export enum PipelineStatus {
  draft = 'draft',
  deployed = 'deployed',
  stopped = 'stopped',
  error = 'error',
}

export enum RunStatus {
  pending = 'pending',
  running = 'running',
  completed = 'completed',
  failed = 'failed',
  replaying = 'replaying',
}

export enum TriggerType {
  manual = 'manual',
  scheduled = 'scheduled',
  event = 'event',
}

export enum NodeExecutionStatus {
  pending = 'pending',
  running = 'running',
  completed = 'completed',
  failed = 'failed',
  retried = 'retried',
}

export enum LogLevel {
  debug = 'debug',
  info = 'info',
  warn = 'warn',
  error = 'error',
}

// ============================================
// Node Types
// ============================================

export type NodeType =
  | 'kafka_source'
  | 'api_source'
  | 'db_source'
  | 'webhook_source'
  | 'python_transform'
  | 'sql_transform'
  | 'filter_transform'
  | 'aggregate_transform'
  | 'kafka_sink'
  | 'db_sink'
  | 's3_sink'
  | 'api_sink'
  | 'custom';

export type NodeCategory = 'source' | 'transform' | 'sink' | 'custom';

// ============================================
// Pipeline Models
// ============================================

export interface NodeConfig {
  // Source configs
  topic?: string;
  connectionString?: string;
  query?: string;
  endpoint?: string;
  method?: string;
  headers?: Record<string, string>;
  pollInterval?: number;

  // Transform configs
  code?: string;
  language?: 'python' | 'sql' | 'javascript';
  dependencies?: string[];

  // Sink configs
  tableName?: string;
  bucket?: string;
  path?: string;
  format?: 'json' | 'parquet' | 'csv';
  batchSize?: number;
  batchTimeout?: number;

  // Common
  brokers?: string[];
  compressionType?: string;

  // Allow additional fields
  [key: string]: any;
}

export interface Node {
  id: string;
  type: NodeType;
  position: Record<string, number>;
  config: NodeConfig;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  data?: Record<string, any>;
}

export interface PipelineDAG {
  nodes: Node[];
  edges: Edge[];
}

export interface PipelineBase {
  name: string;
  description?: string;
  dag: PipelineDAG;
}

export interface PipelineCreate extends PipelineBase {}

export interface PipelineUpdate {
  name?: string;
  description?: string;
  dag?: PipelineDAG;
}

export interface Pipeline extends PipelineBase {
  id: string;
  userId: string;
  status: PipelineStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  deployedAt?: string;
  metadata: Record<string, any>;
}

export interface PipelineListResponse {
  pipelines: Pipeline[];
  total: number;
}

// ============================================
// Execution Models
// ============================================

export interface DeployConfig {
  replicas?: number;
  resources?: Record<string, string>;
  environment?: Record<string, string>;
}

export interface DeployPipelineRequest {
  version?: number;
  config?: DeployConfig;
}

export interface ExecutePipelineRequest {
  triggerType?: TriggerType;
  inputData?: Record<string, any>;
}

export interface ReplayPipelineRequest {
  fromOffset?: number;
  fromTimestamp?: string;
  nodeId?: string;
}

export interface PipelineRun {
  id: string;
  pipelineId: string;
  version: number;
  status: RunStatus;
  triggerType: TriggerType;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
  metrics: Record<string, any>;
}

export interface NodeExecution {
  id: string;
  runId: string;
  nodeId: string;
  nodeType: NodeType;
  status: NodeExecutionStatus;
  inputData?: Record<string, any>;
  outputData?: Record<string, any>;
  errorMessage?: string;
  retryCount: number;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  metrics: Record<string, any>;
}

// ============================================
// Observability Models
// ============================================

export interface MetricPoint {
  timestamp: string;
  metricName: string;
  value: number;
  labels: Record<string, string>;
}

export interface MetricsResponse {
  data: MetricPoint[];
  aggregations?: Record<string, any>;
}

export interface LogEntry {
  id: string;
  pipelineId?: string;
  nodeId?: string;
  runId?: string;
  level: LogLevel;
  message: string;
  context: Record<string, any>;
  timestamp: string;
}

export interface LogsResponse {
  logs: LogEntry[];
  total: number;
  hasMore: boolean;
}

export interface StreamEvent {
  id: string;
  pipelineId: string;
  runId?: string;
  nodeId?: string;
  eventType: string;
  payload: Record<string, any>;
  metadata: Record<string, any>;
  offset?: number;
  topic?: string;
  createdAt: string;
}

// ============================================
// Node Models
// ============================================

export interface NodeTypeInfo {
  type: string;
  category: NodeCategory;
  label: string;
  description: string;
  icon: string;
  configSchema: Record<string, any>;
}

export interface NodeTestRequest {
  config: NodeConfig;
  inputData?: Record<string, any>;
}

export interface NodeTestResponse {
  success: boolean;
  outputData?: Record<string, any>;
  error?: string;
}

// ============================================
// Auth Models
// ============================================

export interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface HealthResponse {
  status: string;
  version?: string;
  mock_mode?: {
    db: boolean;
    auth: boolean;
    kafka: boolean;
    workers: boolean;
  };
  services?: Record<string, string>;
  metrics?: Record<string, any>;
  timestamp?: string;
}
