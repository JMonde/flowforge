# Update Specifications: FlowForge - Visual Streaming Data Pipeline Builder

## Overview

FlowForge is a **visual streaming data pipeline builder** that enables users to create, deploy, and monitor real-time data pipelines through an intuitive drag-and-drop interface. The system combines the visual experience of Notion + Figma with the power of streaming data architectures (Kafka, Spark-like processing) and modern observability.

**Core Value Proposition:**
- Build streaming pipelines visually (no code required for basic flows)
- Real-time execution with Kafka/Redpanda as the backbone
- Event replay and time-travel debugging
- Production-grade observability built-in
- Docker-ready deployment

**Target Audience:**
- Data Engineers building real-time ETL pipelines
- Developers needing streaming capabilities without Kafka expertise
- Portfolio demonstration of distributed systems knowledge

---

## New Features to Add

### 1. API Endpoints

#### Pipeline Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/pipelines` | Create new pipeline |
| `GET` | `/api/v1/pipelines` | List all pipelines |
| `GET` | `/api/v1/pipelines/:id` | Get pipeline details |
| `PUT` | `/api/v1/pipelines/:id` | Update pipeline |
| `DELETE` | `/api/v1/pipelines/:id` | Delete pipeline |
| `POST` | `/api/v1/pipelines/:id/validate` | Validate DAG |
| `POST` | `/api/v1/pipelines/:id/compile` | Compile to executable JSON |
| `POST` | `/api/v1/pipelines/:id/deploy` | Deploy pipeline |
| `POST` | `/api/v1/pipelines/:id/stop` | Stop running pipeline |
| `GET` | `/api/v1/pipelines/:id/versions` | List pipeline versions |
| `POST` | `/api/v1/pipelines/:id/versions` | Create new version |

#### Execution & Runtime
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/pipelines/:id/execute` | Trigger manual execution |
| `GET` | `/api/v1/pipelines/:id/runs` | List pipeline runs |
| `GET` | `/api/v1/pipelines/:id/runs/:runId` | Get run details |
| `POST` | `/api/v1/pipelines/:id/runs/:runId/replay` | Replay from checkpoint |
| `GET` | `/api/v1/pipelines/:id/metrics` | Get real-time metrics |
| `GET` | `/api/v1/pipelines/:id/logs` | Stream pipeline logs |

#### Node & Component Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/nodes` | List available node types |
| `GET` | `/api/v1/nodes/:type/schema` | Get node config schema |
| `POST` | `/api/v1/nodes/:type/test` | Test node configuration |

#### Observability
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/metrics/throughput` | System throughput metrics |
| `GET` | `/api/v1/metrics/latency` | Latency metrics per node |
| `GET` | `/api/v1/metrics/errors` | Error tracking & tracing |
| `GET` | `/api/v1/health` | System health check |

#### Auth & User Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/register` | Register new user |
| `POST` | `/api/v1/auth/login` | Login (JWT) |
| `GET` | `/api/v1/auth/me` | Get current user |
| `POST` | `/api/v1/auth/logout` | Logout |

---

### 2. Database Schema

```sql
-- Users & Authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    key_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    permissions JSONB DEFAULT '{}',
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP
);

-- Pipeline Definitions
CREATE TABLE pipelines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    dag_json JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'draft', -- draft, deployed, stopped, error
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deployed_at TIMESTAMP,
    metadata JSONB DEFAULT '{}'
);

CREATE TABLE pipeline_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID REFERENCES pipelines(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    dag_json JSONB NOT NULL,
    changelog TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    UNIQUE(pipeline_id, version)
);

-- Pipeline Execution & Runs
CREATE TABLE pipeline_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID REFERENCES pipelines(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- pending, running, completed, failed, replaying
    trigger_type VARCHAR(50) DEFAULT 'manual', -- manual, scheduled, event
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    error_message TEXT,
    metrics JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE node_executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID REFERENCES pipeline_runs(id) ON DELETE CASCADE,
    node_id VARCHAR(255) NOT NULL,
    node_type VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- pending, running, completed, failed, retried
    input_data JSONB,
    output_data JSONB,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    duration_ms INTEGER,
    metrics JSONB DEFAULT '{}'
);

-- Event Storage (for replay)
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID REFERENCES pipelines(id) ON DELETE CASCADE,
    run_id UUID REFERENCES pipeline_runs(id) ON DELETE CASCADE,
    node_id VARCHAR(255),
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    metadata JSONB DEFAULT '{}',
    offset BIGINT,
    topic VARCHAR(255),
    partition INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Metrics & Logs
CREATE TABLE metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID REFERENCES pipelines(id) ON DELETE CASCADE,
    node_id VARCHAR(255),
    run_id UUID REFERENCES pipeline_runs(id) ON DELETE CASCADE,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DOUBLE PRECISION NOT NULL,
    labels JSONB DEFAULT '{}',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID REFERENCES pipelines(id) ON DELETE CASCADE,
    node_id VARCHAR(255),
    run_id UUID REFERENCES pipeline_runs(id) ON DELETE CASCADE,
    level VARCHAR(20) NOT NULL, -- debug, info, warn, error
    message TEXT NOT NULL,
    context JSONB DEFAULT '{}',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Node Templates (pre-configured nodes)
CREATE TABLE node_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    node_type VARCHAR(100) NOT NULL,
    config JSONB NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_pipelines_user_id ON pipelines(user_id);
CREATE INDEX idx_pipelines_status ON pipelines(status);
CREATE INDEX idx_pipeline_runs_pipeline_id ON pipeline_runs(pipeline_id);
CREATE INDEX idx_pipeline_runs_status ON pipeline_runs(status);
CREATE INDEX idx_node_executions_run_id ON node_executions(run_id);
CREATE INDEX idx_events_pipeline_id ON events(pipeline_id);
CREATE INDEX idx_events_created_at ON events(created_at);
CREATE INDEX idx_metrics_pipeline_id ON metrics(pipeline_id);
CREATE INDEX idx_metrics_timestamp ON metrics(timestamp);
CREATE INDEX idx_logs_pipeline_id ON logs(pipeline_id);
CREATE INDEX idx_logs_timestamp ON logs(timestamp);
```

---

### 3. UI Components

#### Core Builder Components
| Component | Path | Description |
|-----------|------|-------------|
| `PipelineBuilder` | `/components/builder/PipelineBuilder.tsx` | Main canvas wrapper |
| `NodePalette` | `/components/builder/NodePalette.tsx` | Draggable node sidebar |
| `NodeCanvas` | `/components/builder/NodeCanvas.tsx` | React Flow canvas |
| `FlowNode` | `/components/builder/nodes/FlowNode.tsx` | Base node component |
| `SourceNode` | `/components/builder/nodes/SourceNode.tsx` | Source node (API, DB, Kafka) |
| `TransformNode` | `/components/builder/nodes/TransformNode.tsx` | Transform node (Python, SQL) |
| `SinkNode` | `/components/builder/nodes/SinkNode.tsx` | Sink node (DB, S3, Kafka) |
| `CustomNode` | `/components/builder/nodes/CustomNode.tsx` | User-defined node |
| `EdgeComponent` | `/components/builder/EdgeComponent.tsx` | Custom edge styling |
| `ConnectionLine` | `/components/builder/ConnectionLine.tsx` | Animated connection line |

#### Configuration Panels
| Component | Path | Description |
|-----------|------|-------------|
| `ConfigPanel` | `/components/config/ConfigPanel.tsx` | Side panel wrapper |
| `NodeConfigForm` | `/components/config/NodeConfigForm.tsx` | Dynamic node config |
| `SourceConfig` | `/components/config/sources/SourceConfig.tsx` | Source-specific config |
| `TransformConfig` | `/components/config/transforms/TransformConfig.tsx` | Code editor for transforms |
| `SinkConfig` | `/components/config/sinks/SinkConfig.tsx` | Sink-specific config |
| `PipelineConfig` | `/components/config/PipelineConfig.tsx` | Pipeline-level settings |

#### Observability Components
| Component | Path | Description |
|-----------|------|-------------|
| `ObservabilityDashboard` | `/components/observability/Dashboard.tsx` | Main metrics dashboard |
| `MetricsPanel` | `/components/observability/MetricsPanel.tsx` | Real-time metrics display |
| `ThroughputChart` | `/components/observability/ThroughputChart.tsx` | Throughput visualization |
| `LatencyChart` | `/components/observability/LatencyChart.tsx` | Latency over time |
| `ErrorTracing` | `/components/observability/ErrorTracing.tsx` | Error timeline & tracing |
| `RunTimeline` | `/components/observability/RunTimeline.tsx` | Pipeline run history |
| `LogViewer` | `/components/observability/LogViewer.tsx` | Real-time log stream |
| `NodeStatus` | `/components/observability/NodeStatus.tsx` | Per-node health indicator |

#### Replay & Debugging
| Component | Path | Description |
|-----------|------|-------------|
| `ReplayController` | `/components/replay/ReplayController.tsx` | Replay controls |
| `TimeTravelSlider` | `/components/replay/TimeTravelSlider.tsx` | Historical navigation |
| `EventInspector` | `/components/replay/EventInspector.tsx` | Event payload viewer |
| `DebugPanel` | `/components/replay/DebugPanel.tsx` | Debug information |

#### Layout & Navigation
| Component | Path | Description |
|-----------|------|-------------|
| `DashboardLayout` | `/components/layout/DashboardLayout.tsx` | Main app layout |
| `Sidebar` | `/components/layout/Sidebar.tsx` | Navigation sidebar |
| `Header` | `/components/layout/Header.tsx` | Top navigation |
| `PipelineList` | `/components/pipelines/PipelineList.tsx` | Pipeline grid/list view |
| `PipelineCard` | `/components/pipelines/PipelineCard.tsx` | Pipeline preview card |

#### Shared UI (shadcn/ui based)
| Component | Path | Description |
|-----------|------|-------------|
| `CodeEditor` | `/components/ui/CodeEditor.tsx` | Monaco-based code editor |
| `JsonEditor` | `/components/ui/JsonEditor.tsx` | JSON configuration editor |
| `StatusBadge` | `/components/ui/StatusBadge.tsx` | Status indicator badge |
| `MetricCard` | `/components/ui/MetricCard.tsx` | Metric display card |
| `ToastProvider` | `/components/ui/ToastProvider.tsx` | Toast notifications |

---

### 4. TypeScript Types

```typescript
// Core Pipeline Types
interface Pipeline {
  id: string;
  userId: string;
  name: string;
  description?: string;
  dag: PipelineDAG;
  status: PipelineStatus;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  deployedAt?: Date;
  metadata: Record<string, unknown>;
}

type PipelineStatus = 'draft' | 'deployed' | 'stopped' | 'error';

interface PipelineDAG {
  nodes: Node[];
  edges: Edge[];
}

interface Node {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: NodeData;
  config: NodeConfig;
}

type NodeType = 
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

interface NodeData {
  label: string;
  icon: string;
  status?: NodeStatus;
  metrics?: NodeMetrics;
}

type NodeStatus = 'idle' | 'running' | 'completed' | 'failed' | 'warning';

interface NodeMetrics {
  throughput?: number; // events/sec
  latency?: number; // ms
  errorRate?: number; // percentage
  lastProcessed?: Date;
}

interface NodeConfig {
  // Source configs
  topic?: string;
  connectionString?: string;
  query?: string;
  endpoint?: string;
  method?: string;
  headers?: Record<string, string>;
  
  // Transform configs
  code?: string;
  language?: 'python' | 'sql' | 'javascript';
  dependencies?: string[];
  
  // Sink configs
  tableName?: string;
  bucket?: string;
  path?: string;
  format?: 'json' | 'parquet' | 'csv';
  
  // Common
  retryPolicy?: RetryPolicy;
  batchSize?: number;
  batchTimeout?: number;
}

interface RetryPolicy {
  maxRetries: number;
  backoffMs: number;
  maxBackoffMs: number;
}

interface Edge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  data?: EdgeData;
}

interface EdgeData {
  condition?: string;
  transform?: string;
}

// Execution Types
interface PipelineRun {
  id: string;
  pipelineId: string;
  version: number;
  status: RunStatus;
  triggerType: TriggerType;
  startedAt?: Date;
  completedAt?: Date;
  errorMessage?: string;
  metrics: RunMetrics;
}

type RunStatus = 'pending' | 'running' | 'completed' | 'failed' | 'replaying';
type TriggerType = 'manual' | 'scheduled' | 'event';

interface RunMetrics {
  totalEvents: number;
  processedEvents: number;
  failedEvents: number;
  avgLatency: number;
  throughput: number;
  duration: number;
}

interface NodeExecution {
  id: string;
  runId: string;
  nodeId: string;
  nodeType: NodeType;
  status: ExecutionStatus;
  inputData?: unknown;
  outputData?: unknown;
  errorMessage?: string;
  retryCount: number;
  startedAt?: Date;
  completedAt?: Date;
  durationMs?: number;
  metrics: NodeExecutionMetrics;
}

type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'retried';

interface NodeExecutionMetrics {
  eventsProcessed: number;
  eventsFailed: number;
  avgLatency: number;
  memoryUsage?: number;
  cpuUsage?: number;
}

// Event Types
interface StreamEvent {
  id: string;
  pipelineId: string;
  runId?: string;
  nodeId?: string;
  eventType: string;
  payload: Record<string, unknown>;
  metadata: EventMetadata;
  offset?: number;
  topic?: string;
  partition?: number;
  createdAt: Date;
}

interface EventMetadata {
  schema?: Record<string, unknown>;
  headers?: Record<string, string>;
  key?: string;
  timestamp?: Date;
}

// API Request/Response Types
interface CreatePipelineRequest {
  name: string;
  description?: string;
  dag: PipelineDAG;
}

interface UpdatePipelineRequest {
  name?: string;
  description?: string;
  dag?: PipelineDAG;
}

interface DeployPipelineRequest {
  version?: number;
  config?: DeployConfig;
}

interface DeployConfig {
  replicas?: number;
  resources?: ResourceRequirements;
  environment?: Record<string, string>;
}

interface ResourceRequirements {
  cpu?: string;
  memory?: string;
}

interface ExecutePipelineRequest {
  triggerType?: TriggerType;
  inputData?: Record<string, unknown>;
}

interface ReplayPipelineRequest {
  fromOffset?: number;
  fromTimestamp?: Date;
  nodeId?: string;
}

// Observability Types
interface MetricsQuery {
  pipelineId?: string;
  nodeId?: string;
  runId?: string;
  startTime: Date;
  endTime: Date;
  metricNames?: string[];
}

interface LogQuery {
  pipelineId?: string;
  nodeId?: string;
  runId?: string;
  level?: LogLevel;
  startTime?: Date;
  endTime?: Date;
  search?: string;
}

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface MetricsResponse {
  data: MetricPoint[];
  aggregations?: MetricAggregation[];
}

interface MetricPoint {
  timestamp: Date;
  metricName: string;
  value: number;
  labels: Record<string, string>;
}

interface MetricAggregation {
  metricName: string;
  avg: number;
  min: number;
  max: number;
  sum: number;
  count: number;
}

interface LogsResponse {
  logs: LogEntry[];
  total: number;
  hasMore: boolean;
}

interface LogEntry {
  id: string;
  pipelineId?: string;
  nodeId?: string;
  runId?: string;
  level: LogLevel;
  message: string;
  context: Record<string, unknown>;
  timestamp: Date;
}

// UI State Types
interface BuilderState {
  pipelines: Pipeline[];
  currentPipeline?: Pipeline;
  selectedNode?: Node;
  selectedEdge?: Edge;
  isConfigPanelOpen: boolean;
  isPaletteOpen: boolean;
  zoom: number;
  viewPosition: { x: number; y: number };
}

interface ObservabilityState {
  selectedRun?: PipelineRun;
  selectedNode?: string;
  timeRange: TimeRange;
  refreshInterval: number;
  metrics: MetricsResponse;
  logs: LogEntry[];
}

interface TimeRange {
  start: Date;
  end: Date;
  preset?: '1h' | '6h' | '24h' | '7d' | 'custom';
}

// Node Template Types
interface NodeTemplate {
  id: string;
  userId: string;
  name: string;
  nodeType: NodeType;
  config: NodeConfig;
  description?: string;
  isPublic: boolean;
  createdAt: Date;
}

// Auth Types
interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
}

type UserRole = 'user' | 'admin' | 'viewer';

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

// React Flow Custom Types
import { Node as RFNode, Edge as RFEdge } from 'reactflow';

type FlowNode = RFNode<NodeData, NodeType>;
type FlowEdge = RFEdge<EdgeData>;

interface CustomNodeProps {
  id: string;
  type: NodeType;
  data: NodeData;
  selected: boolean;
  onClick: () => void;
  onConfigChange: (config: NodeConfig) => void;
}
```

---

## Requirements

### Mock Implementation (CRITICAL)
- **MOCK_DB=true**: All features must work with mock database (in-memory + localStorage persistence)
- **Mock Auth**: Must use mock user profile from localStorage (no real JWT required for dev)
- **Mock Kafka**: Implement in-memory event bus that simulates Kafka topics, offsets, and consumer groups
- **Mock Workers**: Simulate pipeline execution with realistic delays and metrics
- **Mock Data**: Seed script should create realistic sample data (pipelines, runs, events, metrics)
- **No Production Changes**: Do not modify production data or configurations
- **Feature Flags**: All mock implementations should be toggleable via environment variables

```bash
# Environment Variables
MOCK_DB=true           # Use in-memory database
MOCK_AUTH=true         # Use mock authentication
MOCK_KAFKA=true        # Use in-memory event bus
MOCK_WORKERS=true      # Use simulated workers
SEED_DATA=true         # Auto-seed sample data on startup
```

### Testing Requirements
- **API Tests**: Test all new endpoints with mock DB (Jest + Supertest)
- **Component Tests**: Test all new/modified components (Jest + React Testing Library)
- **Integration Tests**: Test full user flows (Playwright for E2E)
- **Coverage**: Minimum 70% for new functionality
- **E2E Scenarios**:
  - Create pipeline via drag-and-drop
  - Configure nodes and edges
  - Deploy and execute pipeline
  - View real-time metrics
  - Replay events from history
  - Navigate observability dashboard

---

## Acceptance Criteria

### Backend/API
- [ ] All endpoints work correctly with mock and real implementations
- [ ] Proper authentication/authorization (JWT + mock auth toggle)
- [ ] All endpoints tested with mock DB
- [ ] API tests pass (>70% coverage)
- [ ] DAG validation prevents cycles and invalid configurations
- [ ] Pipeline compilation produces valid executable JSON
- [ ] Event replay works with configurable offsets/timestamps

### Frontend
- [ ] UI components integrated with React Flow
- [ ] Works with mock auth (MOCK_DB=true)
- [ ] Proper error handling with user-friendly messages
- [ ] Real-time updates via WebSocket/SSE for metrics and logs
- [ ] Responsive design (desktop, tablet, mobile)
- [ ] Drag-and-drop node creation works smoothly
- [ ] Configuration panels update in real-time
- [ ] Observability dashboard shows live data

### Code Quality
- [ ] TypeScript strict mode enabled
- [ ] No console errors in production
- [ ] Test coverage > 70%
- [ ] ESLint + Prettier configured
- [ ] Husky pre-commit hooks for linting
- [ ] Docker Compose for local development
- [ ] Documentation (README, API docs, architecture diagrams)

### UX/UI Requirements (Playwright Verified)
- [ ] **Responsive Layout**: Works on 1920x1080, 1366x768, 768x1024, 375x667
- [ ] **Touch Support**: Drag-and-drop works on mobile/touch devices
- [ ] **Performance**: Canvas renders 60fps with 50+ nodes
- [ ] **Accessibility**: WCAG 2.1 AA compliance (keyboard navigation, screen readers)
- [ ] **Loading States**: Proper skeletons and spinners during async operations
- [ ] **Error States**: Graceful degradation with retry options
- [ ] **Empty States**: Helpful guidance for new users
- [ ] **Dark Mode**: Full dark theme support

---

## Verification Steps

### 1. Local Development Setup
```bash
# Clone and install
git clone <repo>
cd flowforge
pnpm install

# Start all services (mock mode)
MOCK_DB=true MOCK_AUTH=true MOCK_KAFKA=true pnpm dev

# Or start with real services
pnpm dev:full  # Starts Kafka, Postgres, ClickHouse, MinIO
```

### 2. Frontend Verification (Playwright)
```bash
# Run E2E tests
pnpm test:e2e

# Manual verification
pnpm dev
# Navigate to http://localhost:3000
```

**Playwright Test Scenarios:**
1. **Pipeline Creation Flow**
   - Navigate to builder
   - Drag source node onto canvas
   - Drag transform node onto canvas
   - Drag sink node onto canvas
   - Connect nodes with edges
   - Configure each node
   - Save pipeline

2. **Pipeline Execution Flow**
   - Deploy pipeline
   - Trigger manual execution
   - Observe real-time metrics
   - View logs stream
   - Verify completion status

3. **Observability Flow**
   - Navigate to dashboard
   - Select pipeline run
   - View throughput chart
   - View latency chart
   - Inspect error tracing
   - Filter logs by level

4. **Replay Flow**
   - Select historical run
   - Use time travel slider
   - Inspect events at specific offset
   - Trigger replay from checkpoint

5. **Responsive Design**
   - Resize to tablet (768x1024)
   - Resize to mobile (375x667)
   - Verify all features accessible
   - Test touch interactions

### 3. Backend Verification
```bash
# Run API tests
pnpm test:api

# Run with coverage
pnpm test:api --coverage

# Verify mock vs real parity
MOCK_DB=true pnpm test:api
MOCK_DB=false pnpm test:api  # Requires Docker services
```

### 4. Docker Verification
```bash
# Start all services
docker-compose up -d

# Verify health
curl http://localhost:8000/api/v1/health

# Check logs
docker-compose logs -f api
docker-compose logs -f worker
docker-compose logs -f kafka
```

### 5. Performance Verification
```bash
# Load test API
pnpm test:load

# Benchmark pipeline execution
# Create pipeline with 10 nodes
# Send 10000 events
# Verify throughput > 1000 events/sec
# Verify latency < 100ms p99
```

---

## Important Notes

### DO NOT
- ❌ Modify production configurations without explicit flag
- ❌ Break existing functionality when adding features
- ❌ Skip mock implementation (MOCK_DB=true must work)
- ❌ Skip tests (all new code requires tests)
- ❌ Ignore TypeScript errors (strict mode required)
- ❌ Hardcode credentials or secrets
- ❌ Use console.log in production code

### DO
- ✅ Ensure all features work with MOCK_DB=true
- ✅ Implement mocks if not present (Kafka, Workers, Auth)
- ✅ Implement tests if not present (API, Component, E2E)
- ✅ Document all new features in README
- ✅ Add seed data for demo purposes
- ✅ Create architecture diagrams
- ✅ Optimize for recruiter demo experience
- ✅ Include example pipelines (realtime-analytics, etl-batch)
- ✅ Make UX/UI polished and responsive
- ✅ Verify with Playwright for cross-browser/device compatibility

### Demo Requirements (Recruiter-Facing)
The following MUST work flawlessly for the demo:

1. **Visual Builder Demo**
   - Open builder, show node palette
   - Drag 3-4 nodes onto canvas
   - Connect them visually
   - Configure a transform with Python code
   - Save pipeline

2. **Real-Time Execution Demo**
   - Deploy pipeline
   - Trigger execution
   - Show live metrics updating
   - Show logs streaming
   - Show nodes changing status (idle → running → completed)

3. **Observability Demo**
   - Navigate to dashboard
   - Show throughput chart
   - Show latency breakdown per node
   - Show error tracing (inject an error to demonstrate)

4. **Replay Demo (WOW Factor)**
   - Select a past run
   - Use time travel slider
   - Show event inspection
   - Trigger replay and show it working

5. **Responsive Demo**
   - Resize browser to tablet size
   - Show layout adapts
   - Resize to mobile size
   - Show core features still accessible

---

## Project Structure

```
/flowforge
├── /apps
│   ├── /web                    # Next.js 14 Frontend
│   │   ├── /app                # App Router pages
│   │   │   ├── /builder        # Pipeline builder
│   │   │   ├── /dashboard      # Observability dashboard
│   │   │   ├── /pipelines      # Pipeline management
│   │   │   └── /api            # API routes (BFF)
│   │   ├── /components         # React components
│   │   │   ├── /builder        # React Flow components
│   │   │   ├── /config         # Configuration panels
│   │   │   ├── /observability  # Metrics & logs
│   │   │   ├── /replay         # Replay controls
│   │   │   └── /ui             # Shared UI (shadcn)
│   │   ├── /lib                # Utilities
│   │   ├── /stores             # Zustand stores
│   │   ├── /types              # TypeScript types
│   │   └── /e2e                # Playwright tests
│   │
│   ├── /api                    # FastAPI Backend
│   │   ├── /app
│   │   │   ├── /api            # API routes
│   │   │   ├── /core           # Config, security
│   │   │   ├── /db             # Database layer
│   │   │   ├── /mocks          # Mock implementations
│   │   │   ├── /models         # Pydantic models
│   │   │   ├── /services       # Business logic
│   │   │   └── /workers        # Background workers
│   │   ├── /tests              # API tests
│   │   └── requirements.txt
│   │
│   └── /worker                 # Python Workers
│       ├── /app
│       │   ├── /engine         # Pipeline execution engine
│       │   ├── /nodes          # Node implementations
│       │   ├── /streaming      # Kafka consumers/producers
│       │   └── /storage        # Storage adapters
│       └── /tests
│
├── /packages
│   ├── /pipeline-engine        # Shared engine (Python)
│   ├── /ui-components          # Shared UI library
│   └── /sdk                    # Python SDK for custom nodes
│
├── /infra
│   ├── docker-compose.yml      # All services
│   ├── docker-compose.mock.yml # Mock-only services
│   ├── /k8s                    # Kubernetes manifests
│   └── /helm                   # Helm charts
│
├── /examples
│   ├── /realtime-analytics     # Demo pipeline
│   ├── /etl-batch              # ETL demo pipeline
│   └── /data-lineage           # Lineage demo pipeline
│
├── /docs
│   ├── architecture.md         # Architecture diagrams
│   ├── api.md                  # API documentation
│   ├── development.md          # Development guide
│   └── deployment.md           # Deployment guide
│
├── README.md                   # Main documentation
├── package.json                # Root package.json
├── pnpm-workspace.yaml         # pnpm workspace
├── tsconfig.json               # TypeScript config
└── .env.example                # Environment variables
```

---

## Questions for User

### Critical Questions (Block Implementation)

1. **Authentication Strategy**: Should we implement real JWT authentication from the start, or begin with mock-only auth and add real auth later? (Recommendation: mock-first for speed, real auth as Phase 2)

2. **Streaming Backend Priority**: Should we prioritize:
   - **Option A**: Redpanda (simpler, no ZooKeeper, easier demo)
   - **Option B**: Kafka (industry standard, more complex)
   - **Option C**: Pure mock event bus with Kafka-compatible API (fastest for demo)
   
   (Recommendation: Option C for initial demo, Option A for production-ready)

3. **Processing Engine Complexity**: For the transform nodes, should we:
   - **Option A**: Execute Python code via subprocess (real execution, security concerns)
   - **Option B**: Use Pyodide (WebAssembly Python in browser, safer)
   - **Option C**: Mock execution with predefined transforms (fastest demo)
   
   (Recommendation: Option C for demo, Option A with sandboxing for production)

4. **Storage Layer Priority**: Which storage backend is most important for the demo?
   - **ClickHouse**: Best for analytics demos, impressive queries
   - **PostgreSQL**: Simpler, universally understood
   - **MinIO/S3**: Good for data lake demos
   - **All three**: Shows multi-storage architecture
   
   (Recommendation: PostgreSQL + MinIO for demo, ClickHouse as bonus)

5. **Demo Pipeline Focus**: Which example pipeline should be the "hero demo"?
   - **Real-time Analytics**: API → Kafka → Transform → ClickHouse → Dashboard
   - **ETL Pipeline**: DB → Transform → S3 → Athena
   - **Event Processing**: Webhook → Filter → Enrich → Multiple Sinks
   - **Data Lineage**: Multi-source → Transform → Lineage Graph
   
   (Recommendation: Real-time Analytics as hero, others as secondary examples)

### Non-Blocking Questions (Can Decide During Implementation)

1. **State Management**: Zustand vs Jotai for React state? (Recommendation: Zustand for simplicity)

2. **Code Editor**: Monaco Editor vs CodeMirror? (Recommendation: Monaco for VS Code feel)

3. **Charting Library**: Recharts vs Chart.js vs Visx? (Recommendation: Recharts for React integration)

4. **WebSocket vs SSE**: For real-time updates? (Recommendation: SSE for simplicity, WebSocket for bidirectional)

5. **CI/CD Platform**: GitHub Actions vs GitLab CI? (Recommendation: GitHub Actions for GitHub-native)

---

## Implementation Phases

### Phase 1: MVP Demo (2-3 weeks)
- [ ] Basic pipeline builder (drag-drop, connect nodes)
- [ ] 3 node types (Source, Transform, Sink)
- [ ] Mock execution engine
- [ ] Simple observability dashboard
- [ ] Docker Compose setup
- [ ] Example pipeline (realtime analytics)
- [ ] README with demo instructions

### Phase 2: Production-Ready (3-4 weeks)
- [ ] Real Kafka/Redpanda integration
- [ ] Worker execution engine
- [ ] ClickHouse storage
- [ ] Event replay functionality
- [ ] Advanced observability (metrics, logs, tracing)
- [ ] Authentication (JWT)
- [ ] Pipeline versioning
- [ ] E2E tests (Playwright)

### Phase 3: Pro Features (2-3 weeks)
- [ ] Multi-tenant support
- [ ] Python SDK for custom nodes
- [ ] AI pipeline suggestions
- [ ] Auto schema detection
- [ ] Data lineage graph
- [ ] Kubernetes deployment
- [ ] Performance optimization

### Phase 4: Polish & Documentation (1 week)
- [ ] Comprehensive documentation
- [ ] Video demo recording
- [ ] Architecture diagrams
- [ ] Performance benchmarks
- [ ] Security audit
- [ ] Final recruiter-ready polish

---

## Success Metrics

### Technical Metrics
- **Pipeline Throughput**: > 1000 events/sec per pipeline
- **Latency**: < 100ms p99 end-to-end
- **Replay Speed**: > 10000 events/sec replay
- **Canvas Performance**: 60fps with 50+ nodes
- **Test Coverage**: > 70% overall

### UX Metrics
- **Time to First Pipeline**: < 2 minutes for new user
- **Demo Flow**: < 5 minutes end-to-end
- **Mobile Usability**: All core features accessible on tablet
- **Accessibility**: WCAG 2.1 AA compliant

### Recruiter Impact
- ✅ Visual builder demonstrates frontend complexity
- ✅ Real-time metrics show backend sophistication
- ✅ Event replay shows distributed systems knowledge
- ✅ Docker setup shows DevOps competence
- ✅ Documentation shows communication skills

---

## Appendix: Example Pipeline JSON

```json
{
  "id": "pipeline-realtime-analytics",
  "name": "Real-Time Analytics Dashboard",
  "description": "Process user events and display real-time metrics",
  "version": 1,
  "dag": {
    "nodes": [
      {
        "id": "source_api_1",
        "type": "api_source",
        "position": { "x": 100, "y": 100 },
        "config": {
          "endpoint": "https://api.example.com/events",
          "method": "GET",
          "pollInterval": 5000,
          "headers": {
            "Authorization": "Bearer ${API_KEY}"
          }
        }
      },
      {
        "id": "transform_filter_1",
        "type": "python_transform",
        "position": { "x": 400, "y": 100 },
        "config": {
          "code": "return event if event['type'] == 'pageview' else None",
          "language": "python",
          "dependencies": []
        }
      },
      {
        "id": "transform_enrich_1",
        "type": "python_transform",
        "position": { "x": 700, "y": 100 },
        "config": {
          "code": "event['country'] = geo_lookup(event['ip']); return event",
          "language": "python",
          "dependencies": ["geoip2"]
        }
      },
      {
        "id": "sink_clickhouse_1",
        "type": "db_sink",
        "position": { "x": 1000, "y": 100 },
        "config": {
          "connectionString": "clickhouse://localhost:9000/analytics",
          "tableName": "pageviews",
          "format": "json",
          "batchSize": 100,
          "batchTimeout": 1000
        }
      },
      {
        "id": "sink_kafka_1",
        "type": "kafka_sink",
        "position": { "x": 1000, "y": 300 },
        "config": {
          "brokers": ["localhost:9092"],
          "topic": "enriched-events",
          "compressionType": "gzip"
        }
      }
    ],
    "edges": [
      {
        "id": "edge_1",
        "source": "source_api_1",
        "target": "transform_filter_1"
      },
      {
        "id": "edge_2",
        "source": "transform_filter_1",
        "target": "transform_enrich_1"
      },
      {
        "id": "edge_3",
        "source": "transform_enrich_1",
        "target": "sink_clickhouse_1"
      },
      {
        "id": "edge_4",
        "source": "transform_enrich_1",
        "target": "sink_kafka_1"
      }
    ]
  },
  "metadata": {
    "author": "demo-user",
    "tags": ["analytics", "realtime", "demo"],
    "category": "examples"
  }
}
```

---

## Appendix: Mock Data Seed

```typescript
// Seed data for demo
const seedData = {
  users: [
    {
      id: 'user-1',
      email: 'demo@flowforge.dev',
      name: 'Demo User',
      role: 'admin'
    }
  ],
  
  pipelines: [
    {
      id: 'pipeline-demo-1',
      name: 'Real-Time Analytics',
      status: 'deployed',
      nodeCount: 5,
      lastRun: new Date(),
      metrics: {
        throughput: 1250,
        latency: 45,
        errorRate: 0.02
      }
    },
    {
      id: 'pipeline-demo-2',
      name: 'ETL Batch Processing',
      status: 'stopped',
      nodeCount: 8,
      lastRun: new Date(Date.now() - 86400000),
      metrics: {
        throughput: 5000,
        latency: 120,
        errorRate: 0.001
      }
    }
  ],
  
  runs: [
    {
      id: 'run-1',
      pipelineId: 'pipeline-demo-1',
      status: 'completed',
      duration: 45000,
      eventsProcessed: 56250,
      startTime: new Date(Date.now() - 3600000)
    }
  ],
  
  events: [
    // Generate 10000 sample events for replay demo
  ],
  
  metrics: [
    // Generate time-series metrics for charts
  ],
  
  logs: [
    // Generate sample logs for log viewer
  ]
};
```

---

**Document Version**: 1.0  
**Last Updated**: March 20, 2026  
**Status**: Ready for Implementation  
**Next Steps**: Review questions, finalize decisions, begin Phase 1
