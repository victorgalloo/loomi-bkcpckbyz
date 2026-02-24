FROM node:22-slim

WORKDIR /app

# Copy workspace files
COPY package.json package-lock.json turbo.json tsconfig.base.json ./
COPY packages/ ./packages/
COPY apps/server/ ./apps/server/

# Install deps
RUN npm ci --ignore-scripts

# Build shared types
RUN cd packages/shared && npx tsc

WORKDIR /app/apps/server
RUN mkdir -p auth_sessions

EXPOSE ${PORT:-3001}
CMD ["npx", "tsx", "src/index.ts"]
