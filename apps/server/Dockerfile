# Build from monorepo root: docker build -f apps/server/Dockerfile .
FROM node:20-slim AS base
WORKDIR /app

# Copy monorepo root files for workspace resolution
COPY package.json package-lock.json* ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY apps/server/package.json ./apps/server/package.json

# Install dependencies
RUN npm ci --omit=dev --workspace=apps/server

# Copy shared types
COPY packages/shared/ ./packages/shared/

# Copy server source
COPY apps/server/tsconfig.json ./apps/server/
COPY apps/server/src/ ./apps/server/src/

# Create auth sessions directory
RUN mkdir -p /app/apps/server/auth_sessions

WORKDIR /app/apps/server

ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["node", "--import", "tsx", "src/index.ts"]
