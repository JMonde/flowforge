# FlowForge Worker - Background Processing
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Install uv
RUN pip install uv

# Copy package files
COPY apps/worker/package.json ./apps/worker/
COPY pnpm-workspace.yaml ./
COPY package.json ./

WORKDIR /app/apps/worker

# Install Python dependencies
RUN uv pip install --system -e . 2>/dev/null || pip install aiokafka httpx pydantic

# Copy source code
COPY apps/worker .

# Set environment
ENV MOCK_DB=true
ENV MOCK_KAFKA=true
ENV WORKER_CONCURRENCY=2

# Run worker
CMD ["python", "worker.py"]
