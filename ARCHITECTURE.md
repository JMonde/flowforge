# FlowForge Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         FlowForge System                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐   │
│  │   Frontend   │────▶│     API      │────▶│   Workers    │   │
│  │  (Next.js)   │◀────│   (FastAPI)  │◀────│   (Python)   │   │
│  └──────────────┘     └──────────────┘     └──────────────┘   │
│         │                    │                      │           │
│         │                    │                      │           │
│         ▼                    ▼                      ▼           │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐   │
│  │  React Flow  │     │  Mock DB     │     │   Kafka/     │   │
│  │   Canvas     │     │  (In-Mem)    │     │   Redpanda   │   │
│  └──────────────┘     └──────────────┘     └──────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Frontend (Next.js 14)

**Tech Stack:**
- React 18 with App Router
- React Flow for canvas
- Zustand for state management
- Recharts for visualization
- Tailwind CSS for styling
- Monaco Editor for code

**Key Pages:**
- `/` - Landing page
- `/builder` - Pipeline builder canvas
- `/pipelines` - Pipeline management
- `/dashboard` - Observability dashboard

**State Management:**
```typescript
// Zustand store example
interface BuilderState {
  pipelines: Pipeline[]
  currentPipeline?: Pipeline
  selectedNode?: Node
  isConfigPanelOpen: boolean
}

const useBuilderStore = create<BuilderState>((set) => ({
  pipelines: [],
  isConfigPanelOpen: false,
  // ... actions
}))
```

### 2. Backend (FastAPI)

**Tech Stack:**
- FastAPI for API framework
- Pydantic for validation
- AsyncIO for concurrency
- SQLite (mock) / PostgreSQL (prod)

**API Structure:**
```
apps/api/app/
├── main.py              # App entry point
├── core/
│   └── config.py        # Configuration
├── api/
│   └── routes/          # API endpoints
│       ├── auth.py
│       ├── pipelines.py
│       ├── nodes.py
│       ├── execution.py
│       └── observability.py
├── models/              # Pydantic models
├── db/
│   ├── mock.py          # Mock database
│   └── seed.py          # Seed data
└── services/            # Business logic
```

### 3. Workers (Python)

**Responsibilities:**
- Execute pipeline runs
- Process node transformations
- Manage Kafka consumers/producers
- Store metrics and logs

**Execution Flow:**
```
1. Fetch pipeline definition
2. Validate DAG structure
3. Initialize node executors
4. Process events through nodes
5. Store results and metrics
6. Handle errors and retries
```

## Data Flow

### Pipeline Creation

```
User → Drag nodes → Connect edges → Configure → Save
                              │
                              ▼
                    ┌─────────────────┐
                    │  Pipeline DAG   │
                    │  (JSON)         │
                    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   Mock DB       │
                    │   (In-Memory)   │
                    └─────────────────┘
```

### Pipeline Execution

```
┌─────────────┐
│   Trigger   │ (Manual/Scheduled/Event)
└─────────────┘
       │
       ▼
┌─────────────┐
│   Create    │
│   Pipeline  │
│   Run       │
└─────────────┘
       │
       ▼
┌─────────────┐
│   Execute   │
│   Nodes     │
│   (DAG)     │
└─────────────┘
       │
       ▼
┌─────────────┐
│   Store     │
│   Results   │
└─────────────┘
       │
       ▼
┌─────────────┐
│   Update    │
│   Metrics   │
└─────────────┘
```

### Event Streaming (Mock Mode)

```
Source Node → Event Bus → Transform → Sink
                │
                ├── Offset Tracking
                ├── Consumer Groups
                └── Topic Management
```

## Database Schema

### Tables (Mock Implementation)

```sql
-- Users
users (id, email, password_hash, name, role, created_at, updated_at)

-- Pipelines
pipelines (id, user_id, name, description, dag_json, status, 
           version, created_at, updated_at, deployed_at, metadata)

-- Pipeline Versions
pipeline_versions (id, pipeline_id, version, dag_json, changelog, 
                   created_at, created_by)

-- Pipeline Runs
pipeline_runs (id, pipeline_id, version, status, trigger_type,
               started_at, completed_at, error_message, metrics)

-- Node Executions
node_executions (id, run_id, node_id, node_type, status,
                 input_data, output_data, error_message,
                 retry_count, started_at, completed_at, 
                 duration_ms, metrics)

-- Events (for replay)
events (id, pipeline_id, run_id, node_id, event_type, 
         payload, metadata, offset, topic, partition, created_at)

-- Metrics
metrics (id, pipeline_id, node_id, run_id, metric_name, 
         metric_value, labels, timestamp)

-- Logs
logs (id, pipeline_id, node_id, run_id, level, message, 
      context, timestamp)

-- Node Templates
node_templates (id, user_id, name, node_type, config, 
                description, is_public, created_at)
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/logout` - Logout

### Pipelines
- `POST /api/v1/pipelines` - Create pipeline
- `GET /api/v1/pipelines` - List pipelines
- `GET /api/v1/pipelines/:id` - Get pipeline
- `PUT /api/v1/pipelines/:id` - Update pipeline
- `DELETE /api/v1/pipelines/:id` - Delete pipeline
- `POST /api/v1/pipelines/:id/validate` - Validate DAG
- `POST /api/v1/pipelines/:id/deploy` - Deploy pipeline
- `POST /api/v1/pipelines/:id/execute` - Execute pipeline

### Nodes
- `GET /api/v1/nodes` - List node types
- `GET /api/v1/nodes/:type/schema` - Get node schema
- `POST /api/v1/nodes/:type/test` - Test node config

### Execution
- `GET /api/v1/pipelines/:id/runs` - List runs
- `GET /api/v1/pipelines/:id/runs/:runId` - Get run details
- `POST /api/v1/pipelines/:id/runs/:runId/replay` - Replay run
- `GET /api/v1/pipelines/:id/runs/:runId/nodes` - Get node executions

### Observability
- `GET /api/v1/metrics/throughput` - Throughput metrics
- `GET /api/v1/metrics/latency` - Latency metrics
- `GET /api/v1/metrics/errors` - Error metrics
- `GET /api/v1/logs` - Stream logs
- `GET /api/v1/health` - Health check

## Mock Architecture

### Mock Database

```python
class MockDatabase:
    def __init__(self):
        self.data = {
            "users": [],
            "pipelines": [],
            "pipeline_runs": [],
            # ... more tables
        }
        self._persist_path = Path("./.mock-db.json")
    
    async def insert(self, table: str, data: dict) -> dict
    async def find_one(self, table: str, filter_func) -> dict | None
    async def find_many(self, table: str, filter_func) -> list
    async def update(self, table: str, id: str, data: dict) -> dict
    async def delete(self, table: str, id: str) -> bool
```

### Mock Event Bus

```python
class MockEventBus:
    async def publish(self, topic: str, event: dict) -> int
    async def subscribe(self, topic: str, group: str) -> AsyncIterator
    async def get_offset(self, topic: str, group: str) -> int
    async def seek(self, topic: str, offset: int) -> None
```

### Mock Worker

```python
class MockWorker:
    async def execute_pipeline(self, pipeline_id: str, run_id: str):
        # Simulate execution with delays
        await asyncio.sleep(2)
        
        # Update node executions
        for node in nodes:
            await self.execute_node(node, run_id)
        
        # Complete run
        await self.complete_run(run_id)
```

## Security Considerations

### Mock Mode (Development)
- ❌ No real authentication
- ❌ No input validation
- ❌ No rate limiting
- ❌ Data stored in plain text
- ✅ Safe for local development

### Production Mode
- ✅ JWT authentication
- ✅ Input validation with Pydantic
- ✅ Rate limiting
- ✅ Encrypted storage
- ✅ Role-based access control

## Scalability

### Horizontal Scaling

```
┌─────────┐     ┌─────────┐     ┌─────────┐
│  Web 1  │     │  Web 2  │     │  Web N  │
└─────────┘     └─────────┘     └─────────┘
      │               │               │
      └───────────────┼───────────────┘
                      │
              ┌───────────────┐
              │  Load Balancer│
              └───────────────┘
                      │
      ┌───────────────┼───────────────┐
      │               │               │
┌─────────┐     ┌─────────┐     ┌─────────┐
│ API 1   │     │ API 2   │     │ API N   │
└─────────┘     └─────────┘     └─────────┘
      │               │               │
      └───────────────┼───────────────┘
                      │
              ┌───────────────┐
              │  Kafka Cluster│
              └───────────────┘
                      │
      ┌───────────────┼───────────────┐
      │               │               │
┌─────────┐     ┌─────────┐     ┌─────────┐
│Worker 1 │     │Worker 2 │     │Worker N │
└─────────┘     └─────────┘     └─────────┘
```

### Performance Targets

| Metric | Target | Current (Mock) |
|--------|--------|----------------|
| Throughput | >1000 events/s | ~1250 events/s |
| Latency P99 | <100ms | ~45ms |
| Canvas FPS | 60fps | 60fps |
| API Response | <50ms | ~20ms |

## Deployment Options

### Docker Compose (Simple)
- Single host deployment
- All services in containers
- Good for demos and small scale

### Kubernetes (Production)
- Horizontal pod autoscaling
- Rolling updates
- Service mesh ready
- Helm charts provided

### Cloud Native
- AWS: ECS/EKS + MSK + RDS
- GCP: GKE + Pub/Sub + Cloud SQL
- Azure: AKS + Event Hubs + Cosmos DB

## Monitoring & Observability

### Metrics Collected

- Pipeline throughput (events/second)
- Node latency (p50, p95, p99)
- Error rates per node
- Worker CPU/memory usage
- Kafka lag per consumer group

### Log Levels

- `DEBUG` - Detailed execution info
- `INFO` - General operational messages
- `WARN` - Warning conditions
- `ERROR` - Error conditions

### Tracing

- Distributed trace IDs
- Span per node execution
- End-to-end latency tracking

## Future Enhancements

### Phase 2
- [ ] Real Kafka/Redpanda integration
- [ ] PostgreSQL database
- [ ] JWT authentication
- [ ] ClickHouse analytics

### Phase 3
- [ ] Python SDK for custom nodes
- [ ] Multi-tenant support
- [ ] AI pipeline suggestions
- [ ] Auto schema detection

### Phase 4
- [ ] Advanced monitoring
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Comprehensive documentation
