# FlowForge Development Guide

## Project Structure

```
flowforge/
├── apps/
│   ├── web/              # Next.js 14 Frontend
│   │   ├── src/
│   │   │   ├── app/      # App Router pages
│   │   │   ├── components/
│   │   │   └── types/
│   │   └── e2e/          # Playwright tests
│   ├── api/              # FastAPI Backend
│   │   ├── app/
│   │   │   ├── api/
│   │   │   ├── core/
│   │   │   ├── db/
│   │   │   ├── models/
│   │   │   └── services/
│   │   └── tests/
│   └── worker/           # Python Workers (TODO)
├── packages/
│   ├── ui/               # Shared UI (TODO)
│   └── sdk/              # Python SDK (TODO)
├── infra/
│   ├── docker-compose.yml
│   └── docker-compose.full.yml
└── examples/
    └── pipelines/        # Example pipelines (TODO)
```

## Development Workflow

### 1. Setup

```bash
# Install dependencies
pnpm install

# Set up environment
cp .env.example .env

# Start in mock mode
pnpm dev
```

### 2. Making Changes

#### Backend (FastAPI)

1. Add new route in `apps/api/app/api/routes/`
2. Add Pydantic models in `apps/api/app/models/`
3. Update mock DB in `apps/api/app/db/mock.py`
4. Write tests in `apps/api/tests/`
5. Run tests: `pnpm test:api`

#### Frontend (Next.js)

1. Add page in `apps/web/src/app/`
2. Add component in `apps/web/src/components/`
3. Add types in `apps/web/src/types/`
4. Write tests: `pnpm test:web`
5. Run E2E: `pnpm test:e2e`

### 3. Testing

```bash
# All tests
pnpm test

# API tests with coverage
cd apps/api && pytest --cov=app

# Frontend unit tests
cd apps/web && npm test

# E2E tests
cd apps/web && npx playwright test
```

### 4. Building

```bash
# Build all
pnpm build

# Build frontend
cd apps/web && npm run build

# Build backend
cd apps/api && python -m compileall .
```

## Mock Implementation

### Mock Database

Located in `apps/api/app/db/mock.py`:

```python
from app.db.mock import mock_db

# Insert
record = await mock_db.insert("pipelines", data)

# Query
records = await mock_db.find_many("pipelines")
record = await mock_db.find_one("pipelines", lambda r: r["id"] == id)

# Update
record = await mock_db.update("pipelines", id, updates)

# Delete
await mock_db.delete("pipelines", id)
```

### Mock Auth

Mock auth is enabled via `MOCK_AUTH=true`:

- Login accepts any credentials
- Returns demo user profile
- JWT tokens are fake strings
- User data stored in localStorage

### Mock Kafka

Mock Kafka simulates:

- Topic publishing
- Consumer groups
- Offset tracking
- Message delivery

### Mock Workers

Mock workers simulate:

- Pipeline execution
- Node processing
- Metrics generation
- Log streaming

## Adding New Features

### 1. New Node Type

**Backend:**
```python
# apps/api/app/api/routes/nodes.py
NODE_TYPES.append(NodeTypeInfo(
    type="new_node_type",
    category="transform",
    label="New Node",
    icon="🆕",
    configSchema={...}
))
```

**Frontend:**
```tsx
// apps/web/src/components/builder/nodes/NewNode.tsx
export function NewNode({ data, selected }: NodeProps) {
  return (
    <div className="...">
      {/* Node UI */}
    </div>
  )
}
```

### 2. New API Endpoint

```python
# apps/api/app/api/routes/my_feature.py
from fastapi import APIRouter

router = APIRouter()

@router.get("/endpoint")
async def my_endpoint():
    return {"data": "value"}
```

Register in `apps/api/app/main.py`:
```python
app.include_router(my_feature.router, prefix="/api/v1/my-feature")
```

### 3. New Page

```tsx
// apps/web/src/app/my-feature/page.tsx
export default function MyFeaturePage() {
  return (
    <div>
      {/* Page content */}
    </div>
  )
}
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MOCK_DB` | `true` | Use in-memory database |
| `MOCK_AUTH` | `true` | Use mock authentication |
| `MOCK_KAFKA` | `true` | Use in-memory event bus |
| `MOCK_WORKERS` | `true` | Use simulated workers |
| `SEED_DATA` | `true` | Auto-seed sample data |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | API URL |
| `NEXT_PUBLIC_ENABLE_MOCKS` | `true` | Enable mock mode |

## Docker Commands

```bash
# Start mock mode
docker-compose up -d

# Start full mode
docker-compose -f docker-compose.full.yml up -d

# View logs
docker-compose logs -f api

# Stop all
docker-compose down

# Rebuild
docker-compose up -d --build
```

## Troubleshooting

### Frontend Issues

```bash
# Clear cache
rm -rf .next
npm run dev

# Reinstall dependencies
rm -rf node_modules
pnpm install
```

### Backend Issues

```bash
# Clear mock DB
rm .mock-db.json

# Restart API
pnpm dev:api

# Check Python version
python --version  # Should be 3.11+
```

### E2E Test Issues

```bash
# Install Playwright browsers
npx playwright install

# Run tests in debug mode
npx playwright test --debug

# Clear test cache
rm -rf playwright-report
```

## Code Style

### TypeScript

- Strict mode enabled
- No `any` types (use `unknown` or proper types)
- Functional components with hooks
- ESLint + Prettier

### Python

- Type hints required
- Async/await for I/O
- Pydantic for validation
- Ruff for linting

### Git

- Feature branches: `feature/my-feature`
- Bug fixes: `fix/bug-description`
- Commits: Conventional Commits format

## Performance Tips

### Frontend

- Use React.memo for expensive components
- Virtualize long lists
- Lazy load routes
- Optimize React Flow renders

### Backend

- Use async database operations
- Cache frequently accessed data
- Batch database operations
- Use connection pooling

## Security Notes

- Mock mode is NOT secure (for dev only)
- Enable real auth for production
- Never commit `.env` files
- Use secrets management in production

## Resources

- [React Flow Docs](https://reactflow.dev/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [FastAPI Docs](https://fastapi.tiangolo.com)
- [Playwright Docs](https://playwright.dev)
- [Recharts Docs](https://recharts.org)
