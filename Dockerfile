# ============================================================
# FreelanceFlow - Multi-stage Dockerfile
# Stage 1: Install deps + build (deps are cached separately)
# Stage 2: Lightweight production runner
# ============================================================

# ---------- Stage 1: Builder ----------
FROM node:20-alpine AS builder

# Install system dependencies needed for native modules (e.g. sharp, bcrypt, prisma)
RUN apk add --no-cache \
 python3 \
 make \
 g++ \
 libc6-compat \
 openssl \
 openssl-dev

WORKDIR /app

# Copy lockfile first for layer caching
COPY package.json package-lock.json ./

# Install ALL dependencies (including devDeps for Prisma generate / TypeScript)
RUN npm ci

# Copy the rest of the source
COPY . .

# Generate Prisma client (must happen after prisma schema is copied)
RUN npx prisma generate

# Build the Next.js app
RUN npm run build

# ---------- Stage 2: Runner ----------
FROM node:20-alpine AS runner

LABEL maintainer="FreelanceFlow <ops@freelanceflow.app>"
LABEL description="FreelanceFlow - Freelance management platform"

WORKDIR /app

# Production-only runtime deps
RUN apk add --no-cache \
 openssl \
 libc6-compat

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
 adduser -S nextjs -u 1001 -G nodejs

# Copy only production artifacts from builder
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./

# Switch to non-root user
USER nextjs

# Expose the application port
EXPOSE 3002

# Environment defaults (override at runtime)
ENV NODE_ENV=production
ENV PORT=3002

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
 CMD node -e "require('http').get('http://localhost:3002/api/health', (r) => { process.exit(r.statusCode === 200 ? 0 : 1) })" || exit 1

# Start the Next.js standalone server
CMD ["node", "server.js"]
