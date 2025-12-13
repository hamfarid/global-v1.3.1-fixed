# Multi-stage build for Ultimate Security Testing Dashboard Backend
# Stage 1: Dependencies
FROM node:20-alpine AS dependencies

WORKDIR /app

# Install system dependencies for building native modules
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    curl \
    bash \
    git \
    sqlite \
    && rm -rf /var/cache/apk/*

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies for building)
RUN npm ci

# Stage 2: Builder
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependencies from previous stage
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

# Run any build steps if needed
# RUN npm run build

# Stage 3: Production
FROM node:20-alpine AS production

WORKDIR /app

# Install only runtime dependencies
RUN apk add --no-cache \
    curl \
    bash \
    sqlite \
    && rm -rf /var/cache/apk/*

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy application files from builder
COPY --from=builder --chown=nodejs:nodejs /app/server.js ./
COPY --from=builder --chown=nodejs:nodejs /app/analyzers ./analyzers
COPY --from=builder --chown=nodejs:nodejs /app/routes ./routes
COPY --from=builder --chown=nodejs:nodejs /app/middleware ./middleware
COPY --from=builder --chown=nodejs:nodejs /app/utils ./utils
COPY --from=builder --chown=nodejs:nodejs /app/database ./database
COPY --from=builder --chown=nodejs:nodejs /app/security-tests ./security-tests
COPY --from=builder --chown=nodejs:nodejs /app/performance-tests ./performance-tests
COPY --from=builder --chown=nodejs:nodejs /app/recon-tests ./recon-tests
COPY --from=builder --chown=nodejs:nodejs /app/k6 ./k6
COPY --from=builder --chown=nodejs:nodejs /app/playwright ./playwright
COPY --from=builder --chown=nodejs:nodejs /app/*.js ./

# Create necessary directories with proper permissions
RUN mkdir -p \
    logs \
    comparisons \
    reports \
    test-results \
    database \
    && chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 4005

# Health check
HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=40s \
    CMD curl -f http://localhost:4005/api/health || exit 1

# Environment variables
ENV NODE_ENV=production
ENV PORT=4005
ENV DATABASE_PATH=/app/database/test_results.db

# Start application
CMD ["node", "server.js"]
