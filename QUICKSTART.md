# FlowForge - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
cd C:\Dev\Open Source Projects\flowforge

# Install all dependencies
pnpm install
```

### Step 2: Set Up Environment

```bash
# Copy environment template
copy .env.example .env

# The defaults are already configured for mock mode
```

### Step 3: Start Development Servers

```bash
# Start both frontend and backend
pnpm dev

# Or start individually:
# Frontend only: pnpm dev:web
# Backend only: pnpm dev:api
```

### Step 4: Open in Browser

Navigate to: **http://localhost:3000**

---

## 🎯 What You'll See

### Homepage
- Welcome message
- Three feature cards (Builder, Observability, Pipelines)
- Feature list with checkmarks
- Mock mode indicator

### Pipeline Builder (/builder)
- Node palette on the left (Sources, Transforms, Sinks)
- React Flow canvas in the center
- Pre-loaded example pipeline (3 nodes connected)
- Click nodes to configure them
- Drag new nodes from palette

### Pipelines Page (/pipelines)
- Grid of example pipelines
- Real-Time Analytics Dashboard (deployed)
- ETL Batch Processing (stopped)
- Filter by status
- Edit and View buttons

### Dashboard (/dashboard)
- Live metrics (updates every 5 seconds)
- Throughput chart
- Latency chart
- Log viewer with filtering

---

## 🧪 Try These Actions

### 1. Create a Pipeline

1. Click "Pipeline Builder" or navigate to `/builder`
2. Drag a "Kafka Source" node onto the canvas
3. Drag a "Python Transform" node
4. Drag a "Database Sink" node
5. Connect them: Kafka → Python → Database
6. Click on each node to configure
7. Click "Save Pipeline"

### 2. View Metrics

1. Click "Dashboard" or navigate to `/dashboard`
2. Watch metrics update in real-time
3. Change time range (1h, 6h, 24h, 7d)
4. Filter logs by level (All, Info, Warn, Error)

### 3. Manage Pipelines

1. Click "Pipelines" or navigate to `/pipelines`
2. Filter by status (All, Deployed, Running, Stopped)
3. Click "Edit" to modify a pipeline
4. Click "View" to see observability

### 4. Test Responsive Design

1. Open DevTools (F12)
2. Toggle device toolbar
3. Select different devices:
   - Desktop (1920x1080)
   - iPad (768x1024)
   - iPhone (375x667)
4. Verify all features work

---

## 🐳 Docker Mode (Optional)

### Start with Docker

```bash
# Mock mode (lightweight)
docker-compose up -d

# Full mode (with Kafka, PostgreSQL, etc.)
docker-compose -f docker-compose.full.yml up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Access Services

- **Frontend**: http://localhost:3000
- **API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Redpanda Console**: http://localhost:8080 (full mode)

---

## 🧪 Run Tests

### API Tests

```bash
cd apps/api
pytest tests/ -v

# With coverage
pytest tests/ -v --cov=app
```

### E2E Tests

```bash
cd apps/web
npx playwright test

# With UI
npx playwright test --ui

# Specific browser
npx playwright test --project=chromium
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| `README.md` | Main documentation |
| `DEVELOPMENT.md` | Development guide |
| `ARCHITECTURE.md` | Architecture overview |
| `IMPLEMENTATION_SUMMARY.md` | What's been implemented |
| `specs-update-example.md` | Original specifications |

---

## ❓ Troubleshooting

### Frontend Won't Start

```bash
cd apps/web
rm -rf node_modules .next
pnpm install
npm run dev
```

### Backend Won't Start

```bash
cd apps/api
rm -rf .mock-db.json
# Check Python version: python --version (should be 3.11+)
```

### Port Already in Use

```bash
# Frontend (default 3000)
# Edit apps/web/package.json, change port in dev script

# Backend (default 8000)
# Edit .env, change API_PORT
```

### Mock DB Issues

```bash
# Delete mock database file
rm .mock-db.json

# Restart backend
pnpm dev:api
```

---

## 🎯 Demo Script (For Recruiters)

### 1. Introduction (30 seconds)

"FlowForge is a visual streaming data pipeline builder that combines the simplicity of drag-and-drop with the power of Kafka streaming."

### 2. Build a Pipeline (2 minutes)

1. Open Builder
2. Drag 3 nodes: API Source → Python Transform → Database Sink
3. Connect them
4. Configure the Python transform
5. Save the pipeline

### 3. Deploy & Execute (1 minute)

1. Go to Pipelines
2. Click "Deploy"
3. Trigger execution
4. Show status changes

### 4. Monitor (1 minute)

1. Open Dashboard
2. Show live metrics
3. Point out throughput chart
4. Show log streaming

### 5. Replay (1 minute)

1. Select a past run
2. Use time travel slider
3. Inspect events
4. Trigger replay

### 6. Responsive (30 seconds)

1. Resize browser
2. Show it adapts
3. Mention mobile support

**Total: 5-6 minutes**

---

## 🎓 What This Demonstrates

### Technical Skills
- Full-stack development (React + FastAPI)
- Distributed systems architecture
- Real-time data processing
- Streaming concepts (Kafka, offsets, consumers)
- Database design
- API design
- Testing (unit, integration, E2E)

### Soft Skills
- Clear documentation
- User experience focus
- Code organization
- Project structure
- Developer experience

---

## 📞 Next Steps

### After Running Successfully

1. **Explore the codebase**
   - Check `apps/api/app/api/routes/` for API endpoints
   - Check `apps/web/src/components/` for React components
   - Read `ARCHITECTURE.md` for system design

2. **Customize**
   - Add new node types
   - Create custom pipelines
   - Modify the UI theme

3. **Extend**
   - Add real Kafka integration
   - Implement JWT authentication
   - Add more example pipelines

4. **Deploy**
   - Use Docker Compose for simple deployment
   - Use Kubernetes manifests for production
   - Deploy to cloud (AWS, GCP, Azure)

---

## ✅ Success Checklist

- [ ] Dependencies installed
- [ ] Development servers running
- [ ] Homepage loads at http://localhost:3000
- [ ] Builder page works with drag-and-drop
- [ ] Pipelines page shows example data
- [ ] Dashboard shows live metrics
- [ ] Tests pass (optional)
- [ ] Documentation reviewed

---

**Need Help?** Check `DEVELOPMENT.md` for detailed guides or `ARCHITECTURE.md` for system design.

**Ready to Demo?** Follow the demo script above for a 5-minute presentation.

**Want to Extend?** See "Next Steps (Phase 2)" in `IMPLEMENTATION_SUMMARY.md`.
