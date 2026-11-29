# SikshaLive — Architecture, Scaling & Deployment Guide

## 1. Zero-Cost High-Scalability Architecture (100–200+ Concurrent Users)

To scale an EdTech platform to **100–200 concurrent users** (and 10,000+ total students) while keeping cloud infrastructure **100% free (or <$10/month)**, the architecture implements five specific engineering patterns:

| Concern | Recommended Zero-Cost / High-Scale Stack | Why This Easily Handles 100–200 Concurrent Users |
| :--- | :--- | :--- |
| **Compute / Hosting** | **Vercel Hobby Tier** (Free) or **AWS Amplify** | Serverless Edge SSR with global CDN caching. Static route responses (`/`, `/courses`) are cached at the edge, requiring 0ms server computation. |
| **Database & Pooling** | **Neon Serverless PostgreSQL** (Free Tier) | Includes built-in **PgBouncer connection pooling**. A typical 1GB micro database exhausts connections at ~85 clients; Neon pooling multiplexes thousands of concurrent client requests across pooled connections. |
| **Authentication** | **Stateless JWT with HTTP-Only Cookies** | Zero database lookups on authenticated page loads. Session tokens are signed using high-performance 256-bit Web Crypto (`jose`), eliminating third-party Auth SaaS fees. |
| **Static & PDF Storage** | **Cloudflare R2** (10 GB Free Forever) or **AWS S3** | Cloudflare R2 has **$0 egress bandwidth fees** (unlike AWS S3 egress costs), allowing thousands of student PDF notes downloads without incurring bills. |
| **Video Streaming** | **Cloudflare Stream** or **Unlisted Embeds** | Never route heavy video streams through your Next.js server or basic S3 buckets. Cloudflare Stream delivers adaptive HLS/DASH with RS256 signed playback DRM tokens. |

---

## 2. Quick Local Start (Zero Setup)

The project includes an initialized SQLite database and pre-populated deterministic seed data so you can run and demo both panels immediately:

```bash
# 1. Start the Next.js development server
npm run dev

# 2. Open in your browser
http://localhost:3000
```

### Pre-Seeded Demonstration Accounts

| Role | Email | Password | Access & Features |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@sikshalive.in` | `admin123` | Full access to `/admin`: Overview KPIs, Course Wizard, Curriculum Builder, Teams Live Scheduler, Quiz MCQ authoring, Student Ledger. |
| **Student** | `student@sikshalive.in` | `student123` | Full access to `/dashboard`: Enrolled in **JEE Physics Crash Batch 2026** with 100% completion, live Microsoft Teams banner, and earned verifiable certificate `SL-2026-8F4A-91C2`. |

*(Note: The login page at `/login` also features one-click buttons to automatically fill student or admin demo credentials).*

---

## 3. Switching to Production PostgreSQL (Neon / Supabase / AWS RDS)

When you are ready to deploy to production:

1. **Obtain your pooled PostgreSQL connection string** from Neon (free at [neon.tech](https://neon.tech)) or Supabase.
2. In your production environment variables (e.g., on Vercel or AWS Amplify), set:
   ```env
   DATABASE_URL="postgresql://user:password@ep-sample-pooler.ap-south-1.neon.tech/neondb?sslmode=require&connection_limit=5&pool_timeout=15"
   JWT_SECRET="your-cryptographically-random-256-bit-secret"
   NEXT_PUBLIC_APP_URL="https://app.sikshalive.in"
   ```
3. To use native PostgreSQL with enums, apply the schema:
   ```bash
   npx prisma db push --schema=prisma/schema.postgresql.prisma
   ```

---

## 4. Anti-Cheat & Security Measures

- **Answer Key Masking**: The `/api/courses/[courseId]/quiz/start` endpoint strips `correctIndex` from questions before sending JSON payloads to the browser.
- **Server-Side Timers**: The countdown timer is strictly verified against the database `startedAt` timestamp with a 15-second grace window for network latency.
- **Protected Microsoft Teams URLs**: Live class links are omitted from public catalog responses and are only returned to authenticated, enrolled students.
- **Cryptographic Certificates**: Certificates generate 64-bit random codes (`SL-2026-XXXX-XXXX`) and provide public verification at `/verify/[certificateCode]`.
