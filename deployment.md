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
NEXT_PUBLIC_APP_URL="https://your-domain.com"
PORT=3000

# ----------------------------------------------------
# 2. DATABASE (Serverless PostgreSQL)
# ----------------------------------------------------
# Neon.tech or Supabase connection string with pooling enabled
DATABASE_URL="postgresql://user:password@ep-sample-pooler.us-east-2.aws.neon.tech/sikshadry?sslmode=require&pgbouncer=true"
DIRECT_URL="postgresql://user:password@ep-sample.us-east-2.aws.neon.tech/sikshadry?sslmode=require"

# ----------------------------------------------------
# 3. AUTHENTICATION & SECURITY (JWT)
# ----------------------------------------------------
# Generate using: openssl rand -base64 64
JWT_SECRET="generate-a-secure-64-byte-base64-string-here"
ADMIN_REGISTRATION_KEY="siksha-prod-admin-auth-key-2026"

# ----------------------------------------------------
# 4. CLOUDFLARE STREAM (HLS Video Delivery)
# ----------------------------------------------------
CLOUDFLARE_ACCOUNT_ID="your_cloudflare_account_id"
CLOUDFLARE_STREAM_API_TOKEN="your_cf_stream_token"

# ----------------------------------------------------
# 5. OBJECT STORAGE (AWS S3 / Cloudflare R2)
# ----------------------------------------------------
S3_REGION="auto" # or us-east-1
S3_ENDPOINT="https://<accountid>.r2.cloudflarestorage.com"
S3_BUCKET="siksha-materials"
S3_ACCESS_KEY_ID="your_r2_access_key"
S3_SECRET_ACCESS_KEY="your_r2_secret_key"
NEXT_PUBLIC_S3_PUBLIC_DOMAIN="https://materials.your-domain.com"

# ----------------------------------------------------
# 6. MICROSOFT TEAMS LIVE GRAPH INTEGRATION (Optional)
# ----------------------------------------------------
MS_TEAMS_TENANT_ID="your-azure-ad-tenant-id"
MS_TEAMS_CLIENT_ID="your-azure-app-client-id"
MS_TEAMS_CLIENT_SECRET="your-azure-app-secret"
```

---

## 4. Database Setup & PostgreSQL Migration

SikshaLive comes with both a local SQLite schema (`prisma/schema.prisma`) for testing and a hardened PostgreSQL schema (`prisma/schema.postgresql.prisma`) for production.

### Step 4.1: Switch to PostgreSQL Schema
```bash
cp prisma/schema.postgresql.prisma prisma/schema.prisma
```

### Step 4.2: Run Database Migrations
```bash
# Push schema directly to your serverless PostgreSQL database:
npx prisma db push

# Generate Prisma Client:
npx prisma generate
```

### Step 4.3: Seed Production Catalog & Sample Data (Optional)
```bash
npx tsx scripts/seed.ts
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

# Switch to Postgres schema if building for production
RUN cp prisma/schema.postgresql.prisma prisma/schema.prisma || true
RUN npx prisma generate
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
- **Connection Pooling**: Neon/Supabase handles 10,000+ pooled connections using PgBouncer. Ensure `?pgbouncer=true` is appended to `DATABASE_URL`.
- **Stateless Authentication**: JWT session cookies are decoded with zero database queries for regular page loads (`src/lib/auth.ts`).
- **CDN Caching**: Next.js Static Site Generation (SSG) caches the landing page (`/`) and course catalog (`/courses`) at the Cloudflare edge.

### 2. Live Session Failover
- If Microsoft Teams links expire, instructors can update the live session URL in real-time from `/admin/courses/[id]/studio` -> **Teams Live Scheduling** tab.
- All enrolled students receive updated meeting links instantly without application redeployment.

### 3. Certificate Revocation & Verification
- Public verification is hosted at `/verify/[certId]`.
- Certificates include SHA-256 cryptographic hashes and can be validated without authentication.
