FROM node:22-slim

WORKDIR /app

# Copy workspace root files
COPY package.json package-lock.json turbo.json tsconfig.base.json ./

# Copy packages
COPY packages/ ./packages/

# Copy server
COPY apps/server/ ./apps/server/

# Install all deps
RUN npm ci

# Build shared types
RUN cd packages/shared && npx tsc

WORKDIR /app/apps/server

# Create auth dir
RUN mkdir -p auth_sessions

EXPOSE 3001

CMD ["npx", "tsx", "src/index.ts"]
