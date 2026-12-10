# SikshaLive — Production Deployment & Operations Architecture Guide

This guide details the complete production deployment procedure for **SikshaLive**, a premier university-grade learning management and synchronous cohort platform featuring structured modular curriculum progression with real-time live masterclass broadcasts and proctored diagnostic assessment arenas.

---

## 1. System Architecture Overview

```
                          ┌────────────────────────┐
                          │   Cloudflare DNS / CDN  │
                          └───────────┬────────────┘
                                      │
                         HTTPS / Edge Termination
                                      │
                                      ▼
                      ┌────────────────────────────────┐
                      │    Next.js 14 Web Application   │
                      │  (Vercel / AWS ECS / Railway)  │
                      └───────┬───────────────┬────────┘
                              │               │
                 Database (Prisma)    Cloud Storage & Streaming
                              │               │
               ┌──────────────▼──────┐        ├─ Cloudflare Stream (HLS/DASH)
               │  PostgreSQL Cluster │        ├─ AWS S3 / Cloudflare R2 (PDFs/Notes)
               │ (Neon.tech/Supabase)│        └─ Microsoft Teams REST Graph API
               └─────────────────────┘
```

---

## 2. Infrastructure Prerequisites

| Component | Recommended Service | Free Tier / Scalability |
| :--- | :--- | :--- |
| **App Hosting** | Vercel / Railway / AWS ECS Fargate | Handles 100–200 concurrent users seamlessly |
| **Relational Database** | Neon.tech (Serverless Postgres) or Supabase | Autoscaling serverless connection pooling (PgBouncer) |
| **Video Streaming** | Cloudflare Stream | Global edge-cached HLS/DASH adaptive bitrate delivery |
| **Material Storage** | AWS S3 / Cloudflare R2 | S3-compatible presigned URLs for lecture notes and DPP PDFs |
| **Live Cohorts** | Microsoft Teams | Enterprise Tenant Graph API Webhooks & SSO |

---

## 3. Environment Variables Reference

Create a `.env.production` file on your hosting provider with the following keys:

```bash
# ----------------------------------------------------
# 1. APPLICATION CORE
# ----------------------------------------------------
NODE_ENV="production"
NEXT_PUBLIC_APP_URL="https://sikshalive.online"
PORT=3000

# ----------------------------------------------------
# 2. DATABASE (Serverless PostgreSQL via Neon)
# ----------------------------------------------------
# Pooled runtime URL + direct unpooled URL for Prisma migrations
DATABASE_URL="postgresql://user:password@ep-sample-pooler.ap-south-1.aws.neon.tech/sikshalive?sslmode=require&connection_limit=5&pool_timeout=15"
DATABASE_URL_UNPOOLED="postgresql://user:password@ep-sample.ap-south-1.aws.neon.tech/sikshalive?sslmode=require"

# ----------------------------------------------------
# 3. AUTHENTICATION & SECURITY (JWT)
# ----------------------------------------------------
# Generate using: openssl rand -base64 64
JWT_SECRET="generate-a-secure-64-byte-base64-string-here"
ADMIN_BOOTSTRAP_EMAIL="admin@sikshalive.online"

# ----------------------------------------------------
# 4. CLOUDFLARE STREAM (HLS Video Delivery - Optional)
# ----------------------------------------------------
CLOUDFLARE_ACCOUNT_ID="your_cloudflare_account_id"
CLOUDFLARE_API_TOKEN="your_cf_stream_token"
CLOUDFLARE_STREAM_SIGNING_KEY_ID="signing-key-id"
CLOUDFLARE_STREAM_SIGNING_JWK="base64-encoded-rsa-jwk"

# ----------------------------------------------------
# 5. OBJECT STORAGE (Vercel Blob or S3 / Cloudflare R2)
# ----------------------------------------------------
AWS_REGION="ap-south-1"
AWS_S3_ENDPOINT="https://<accountid>.r2.cloudflarestorage.com"
AWS_S3_BUCKET_NAME="sikshalive-media-production"
AWS_ACCESS_KEY_ID="your_r2_access_key"
AWS_SECRET_ACCESS_KEY="your_r2_secret_key"
NEXT_PUBLIC_CLOUDFRONT_URL="https://cdn.sikshalive.online"
```

---

## 4. Database Setup & PostgreSQL Migration

SikshaLive uses SQLite (`prisma/schema.prisma`) for local/CI workflows and versioned PostgreSQL (`prisma/postgresql/schema.prisma`, synced to `prisma/schema.postgresql.prisma`) for production. Run `npm run db:generate` to auto-select the active schema from `DATABASE_URL` and deploy migrations cleanly.

### Step 4.1: Generate Client & Deploy Migrations
```bash
# Auto-selects SQLite or PostgreSQL from DATABASE_URL and runs migrations on Vercel:
npm run db:generate

# Or push PostgreSQL schema directly in fresh environments:
npx prisma db push --schema=prisma/postgresql/schema.prisma
```

### Step 4.2: Seed Production Catalog & Sample Data (Optional)
```bash
npx tsx prisma/seed.ts
```

---

## 5. Deployment Options

### Option A: Deploy to Vercel (Recommended)

1. **Push your repository to GitHub**:
   ```bash
   git add .
   git commit -m "feat: production ready deployment"
   git push origin main
   ```
2. **Connect to Vercel**:
   - Visit [vercel.com/new](https://vercel.com/new) and select the `Shiksha-LIVE` repository.
   - Framework Preset: **Next.js**.
   - Root Directory: `./`.
3. **Configure Environment Variables**:
   - Add all variables from Section 3 into the Vercel Project Settings.
4. **Deploy**:
   - Click **Deploy**. Vercel will run `npm run build` and provision global edge lambdas.

---

### Option B: Deploy via Docker / AWS ECS / DigitalOcean / Railway

A production-ready Dockerfile for standalone containerization:

```dockerfile
# Stage 1: Build dependencies & compilation
FROM node:20-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl

COPY package*.json ./
RUN npm ci

COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Generate Prisma client from active DATABASE_URL schema
RUN npm run db:generate
RUN npm run build

# Stage 2: Minimal Production Runtime
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

USER nextjs
EXPOSE 3000

CMD ["npm", "start"]
```

---

## 6. Pre-Launch Verification Checklist (UAT Audit)

Before routing public domain DNS traffic, execute the local audit test runner:

```bash
# 1. Execute end-to-end UAT audit script
npx tsx tests/uat-audit.ts

# Expected Output:
# [PASS] Health API & Environment Verification
# [PASS] Public Course Catalog Discovery
# [PASS] JWT Student Authentication Lifecycle
# [PASS] Course Enrollment & Lesson Progress
# [PASS] Proctored Quiz Engine & Anti-Cheat Validation
# Passed: 5 / 5
```

```bash
# 2. Execute Next.js Production Build
npm run build
```

---

## 7. Operational Runbook & Maintenance

### 1. Scaling to 100–200 Concurrent Users
- **Connection Pooling**: Neon handles pooled connections using PgBouncer. Ensure `sslmode=require&connection_limit=5&pool_timeout=15` is appended to `DATABASE_URL` alongside `DATABASE_URL_UNPOOLED` for migrations.
- **Stateless Authentication**: JWT session cookies are decoded with zero database queries for regular page loads (`src/lib/auth.ts`).
- **CDN Caching**: Next.js Static Site Generation (SSG) caches the landing page (`/`) and course catalog (`/courses`) at the Cloudflare edge.

### 2. Live Session Failover
- If Microsoft Teams links expire, instructors can update the live session URL in real-time from `/admin/courses/[id]/studio` -> **Teams Live Scheduling** tab.
- All enrolled students receive updated meeting links instantly without application redeployment.

### 3. Certificate Revocation & Verification
- Public verification is hosted at `/verify/[certId]`.
- Certificates include SHA-256 cryptographic hashes and can be validated without authentication.
