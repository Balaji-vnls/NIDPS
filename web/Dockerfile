# Multi-stage build for NIDPS Web Application

# Stage 1: Build C++ NIDPS Core
FROM ubuntu:22.04 AS nidps-builder

# Install build dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    cmake \
    git \
    && rm -rf /var/lib/apt/lists/*

# Copy NIDPS source code
WORKDIR /nidps-src
COPY ../*.cpp ../*.h ../CMakeLists.txt ../Makefile ./
COPY ../config.h ./

# Build NIDPS
RUN mkdir -p build && cd build && \
    cmake .. && \
    make -j$(nproc)

# Stage 2: Build React Frontend
FROM node:18-alpine AS frontend-builder

WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci --only=production

COPY client/ ./
RUN npm run build

# Stage 3: Setup Node.js Backend
FROM node:18-alpine AS backend-builder

WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --only=production

# Stage 4: Final Production Image
FROM node:18-alpine

# Install runtime dependencies
RUN apk add --no-cache \
    dumb-init \
    && addgroup -g 1001 -S nidps \
    && adduser -S nidps -u 1001

# Create app directory
WORKDIR /app

# Copy NIDPS binary from builder
COPY --from=nidps-builder /nidps-src/build/nidps ./nidps
RUN chmod +x ./nidps

# Copy backend
COPY --from=backend-builder /app/server/node_modules ./server/node_modules
COPY server/ ./server/

# Copy frontend build
COPY --from=frontend-builder /app/client/build ./client/build

# Create necessary directories
RUN mkdir -p data/logs data/database data/images && \
    chown -R nidps:nidps /app

# Switch to non-root user
USER nidps

# Expose ports
EXPOSE 3000 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node server/healthcheck.js

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "server/index.js"]