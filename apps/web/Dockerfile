# FlowForge Web - Next.js Frontend
FROM node:20-alpine

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

# Copy package files
COPY apps/web/package.json ./apps/web/
COPY pnpm-workspace.yaml ./
COPY package.json ./

# Install dependencies
RUN pnpm install --filter @flowforge/web

# Copy source code
COPY apps/web ./apps/web

WORKDIR /app/apps/web

# Expose port
EXPOSE 3000

# Set environment
ENV NODE_ENV=production

# Build and start
RUN pnpm build

CMD ["pnpm", "start"]
