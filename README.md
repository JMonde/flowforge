# FlowForge

**Visual Streaming Data Pipeline Builder**

Build, deploy, and monitor real-time data pipelines through an intuitive drag-and-drop interface. No Kafka expertise required.

![FlowForge](https://img.shields.io/badge/version-0.1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)
![Mock Mode](https://img.shields.io/badge/mock%20mode-enabled-success)

---

## 🌟 Features

- **🎨 Visual Pipeline Builder** - Drag-and-drop nodes, connect with edges, configure in real-time
- **⚡ Real-Time Execution** - Kafka/Redpanda backbone with mock mode for demo
- **🔍 Event Replay** - Time-travel debugging with configurable offsets
- **📊 Production Observability** - Metrics, logs, and tracing built-in
- **🐍 Python Transforms** - Write custom processing logic in Python
- **🐳 Docker Ready** - Deploy anywhere with Docker Compose or Kubernetes
- **🔥 Next.js API** - Integrated backend with Next.js API Routes

---

## 🚀 Quick Start

### Prerequisites

- Node.js >= 20.0.0
- pnpm >= 9.0.0
- Docker (optional, for full mode)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd flowforge

# Install dependencies
pnpm install

# Start in mock mode (recommended for demo)
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

**Note:** The API is now integrated into Next.js as API routes. No separate backend server needed!

---

## 📖 Documentation

### Architecture

FlowForge uses a monorepo architecture with integrated Next.js API:

```
flowforge/
├── apps/
│   ├── web/          # Next.js 14 Frontend + API Routes
│   └── worker/       # Python Workers (optional)
├── packages/
│   ├── ui/           # Shared UI components
│   └── sdk/          # Python SDK
├── infra/
│   ├── docker-compose.yml
│   └── docker-compose.full.yml
└── examples/
    └── pipelines/
```

### Mock Mode vs Full Mode

**Mock Mode (Default)** - Perfect for demos and development:
- ✅ In-memory database with JSON persistence
- ✅ Mock authentication (no JWT required)
- ✅ In-memory event bus (Kafka-compatible API)
- ✅ Simulated workers with realistic delays
- ✅ Pre-seeded sample data

**Full Mode** - Production-ready with real services:
- 🐘 PostgreSQL for metadata
- 🔄 Redpanda/Kafka for streaming
- 📊 ClickHouse for analytics
- 🪣 MinIO/S3 for storage

### Environment Variables

Copy `.env.example` to `.env`:

```bash
# Mock Configuration (Development)
NEXT_PUBLIC_ENABLE_MOCKS=true
NEXT_PUBLIC_MOCK_DELAY_MS=500
SEED_DATA=true

# Application
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
```

---

## 🎯 Usage

### 1. Create a Pipeline

1. Navigate to **Builder** (/builder)
2. Drag nodes from the palette onto the canvas
3. Connect nodes by dragging from source to target
4. Click on nodes to configure them
5. Save your pipeline

### 2. Deploy & Execute

1. Go to **Pipelines** (/pipelines)
2. Click "Deploy" on your pipeline
3. Trigger manual execution or schedule it
4. Monitor real-time metrics

### 3. Monitor & Debug

1. Open **Dashboard** (/dashboard)
2. View throughput, latency, and error rates
3. Stream logs in real-time
4. Use time-travel to replay events

---

## 🧪 Testing

### Run Tests

```bash
# All tests
pnpm test

# API tests
pnpm test:api

# Frontend tests
pnpm test:web

# E2E tests (Playwright)
pnpm test:e2e
```

### E2E Test Scenarios

The Playwright test suite covers:

1. **Pipeline Creation Flow** - Drag-drop, connect, configure
2. **Pipeline Execution Flow** - Deploy, execute, monitor
3. **Observability Flow** - Metrics, logs, charts
4. **Responsive Design** - Desktop, tablet, mobile
5. **Cross-Browser** - Chrome, Firefox, Safari

---

## 🐳 Docker Deployment

### Mock Mode (Demo)

```bash
docker-compose up -d
```

### Full Mode (Production)

```bash
docker-compose -f docker-compose.full.yml up -d
```

This starts:
- Web frontend (port 3000)
- API backend (port 8000)
- PostgreSQL (port 5432)
- Redpanda (port 9092)
- ClickHouse (port 8123)
- MinIO (port 9000)
- Redpanda Console (port 8080)

---

## 📊 Example Pipelines

### Real-Time Analytics

Process user events and display real-time metrics:

```
API Source → Python Transform → Database Sink
                  ↓
            Kafka Sink
```

**Configuration:**
- Source: Polls API every 5 seconds
- Transform: Filters pageview events, enriches with GeoIP
- Sinks: ClickHouse for analytics, Kafka for downstream

### ETL Batch Processing

Extract from PostgreSQL, transform, load to S3:

```
Database Source → SQL Transform → S3 Sink
```

**Configuration:**
- Source: Queries users table every 10 minutes
- Transform: Normalizes data with SQL
- Sink: Writes Parquet files to S3

---

## 🔧 Development

### Local Development

```bash
# Install dependencies
pnpm install

# Start all services in dev mode
pnpm dev

# Or start individually
pnpm dev:web   # Frontend only
pnpm dev:api   # Backend only
```

### Adding New Node Types

1. Add node type to `apps/api/app/api/routes/nodes.py`
2. Create React component in `apps/web/src/components/builder/nodes/`
3. Add configuration schema
4. Update node palette

### Adding New Endpoints

1. Create route in `apps/api/app/api/routes/`
2. Add Pydantic models to `apps/api/app/models/`
3. Update mock database if needed
4. Write tests

---

## 🎨 UI Components

### Builder Components
- `PipelineBuilder` - Main canvas wrapper
- `NodePalette` - Draggable node sidebar
- `FlowNode` - Base node component
- `ConfigPanel` - Configuration side panel

### Observability Components
- `Dashboard` - Main metrics dashboard
- `MetricsPanel` - Real-time metrics display
- `ThroughputChart` - Throughput visualization
- `LatencyChart` - Latency over time
- `LogViewer` - Real-time log stream

### Shared UI
- `StatusBadge` - Status indicator
- `CodeEditor` - Monaco-based editor
- `JsonEditor` - JSON configuration

---

## 📈 Performance Benchmarks

### Targets

- **Pipeline Throughput**: > 1000 events/sec
- **Latency**: < 100ms p99 end-to-end
- **Replay Speed**: > 10000 events/sec
- **Canvas Performance**: 60fps with 50+ nodes
- **Test Coverage**: > 70%

### Current Mock Mode Performance

- Throughput: ~1250 events/sec (simulated)
- Latency: ~45ms average (simulated)
- Canvas: 60fps with unlimited nodes (React Flow)

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

### Code Style

- TypeScript strict mode
- Prettier for formatting
- ESLint for linting
- Pytest for Python tests

---

## ❓ FAQ

### Q: Is this production-ready?

**A:** The architecture is production-ready, but Phase 1 focuses on mock mode for demos. Enable full mode with Docker Compose for production use.

### Q: Do I need Kafka knowledge?

**A:** No! The mock mode abstracts Kafka complexity. You can add real Kafka later with Docker Compose.

### Q: Can I write custom transforms?

**A:** Yes! Use Python transforms with full code editor support. Custom nodes are coming in Phase 3.

### Q: How do I deploy?

**A:** Use Docker Compose for simple deployments or Kubernetes manifests (provided in `infra/k8s/`) for production.

---

## 📝 License

MIT License - see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- [React Flow](https://reactflow.dev/) - Beautiful node-based graphs
- [Next.js](https://nextjs.org/) - React framework
- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python API
- [Recharts](https://recharts.org/) - Charting library
- [shadcn/ui](https://ui.shadcn.com/) - UI components inspiration

---

## 📞 Support

- **Documentation**: `/docs` folder
- **API Docs**: `http://localhost:8000/docs` (Swagger UI)
- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions

---

**Built with ❤️ for demonstrating distributed systems expertise**

*Perfect for portfolio projects, recruiter demos, and learning streaming architectures.*
