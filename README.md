# SikshaLive — Next-Gen Live Learning Infrastructure

> **Rigorous Modular Syllabi + High-Velocity Real-Time Live Cohorts**  
> Engineered for zero-cost scalability (100–200 concurrent active scholars) on Vercel, Neon Serverless PostgreSQL with PgBouncer connection pooling, and Cloudflare Stream / R2.

---

## 🏛️ System Architecture

```
                          ┌────────────────────────┐
                          │   Cloudflare DNS / CDN  │
                          └───────────┬────────────┘
                                      │
                         HTTPS / TLS Edge Termination
                                      │
                                      ▼
                      ┌────────────────────────────────┐
                      │    Next.js 14 App Router       │
                      │  (Vercel / Docker / Railway)   │
                      └───────┬───────────────┬────────┘
                              │               │
                 Prisma Database Client   Cloud Storage & Realtime
                              │               │
               ┌──────────────▼──────┐        ├─ Cloudflare Stream (HLS/DASH)
               │ Serverless Postgres │        ├─ Cloudflare R2 / AWS S3 (Lecture Notes)
               │ (Neon.tech/PgBouncer)│        └─ Microsoft Teams Graph API
               └─────────────────────┘
```

---

## 🌟 Core Pedagogical & Functional Features

### 1. Distinct Portals & Strict RBAC Isolation
- **Public & Student Portal**:
  - Filterable Course & Cohort Catalog (`/courses`, `/courses/[slug]`)
  - Personalized Learner Workspace (`/dashboard`) with weekly live timetable & accomplishment showcase
  - Split-Screen Course Player (`/learn/[courseId]`) with collapsible syllabus drawer, synchronized notes, and 24/7 Doubt Cell
  - Proctored CBT Assessment Arena (`/learn/[courseId]/test`) with anti-cheat protection
  - Printable Verifiable Certificate (`/certificates/[certId]`) with public QR registry (`/verify/[certId]`)
  - Dedicated Sign-Out Confirmation Page (`/logout`)
- **Admin Studio (Separated Protected Portal)**:
  - Telemetry KPIs (`/admin`): Active courses, delivery mode split, enrollments, certificates minted
  - Course Creation Wizard (`/admin/courses/new`) with auto-scaffolded N-module curricula
  - Unified 4-Tab Studio (`/admin/courses/[id]`): Metadata, Teams Scheduler, Curriculum Builder, MCQ Quiz Builder
  - Student Credential Ledger (`/admin/students`)
  - Protected by Edge Middleware, Server Actions, and strict role guards (`role === "ADMIN"`).

### 2. SikshaLive Pedagogy
- **Academic Progression Structure**:
  - Structured week-by-week modular syllabus progression with prerequisite milestone gates
  - Verified cryptographic certificates issued upon reaching passing threshold
- **Real-Time Live Cohort Mechanics**:
  - Weekly live Microsoft Teams lecture schedules with direct single sign-on join links
  - Daily Practice Problems (DPP) arena with instant scoring, formula derivations, and video solutions
  - 24/7 Dedicated Doubt Cell with upvoting, categorization, and faculty answers

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 20+
- npm 10+

### Installation & Local Run
```bash
# 1. Install dependencies
npm ci

# 2. Setup SQLite database & generate Prisma client
npx prisma db push

# 3. Seed initial secure Admin and Student accounts
npm run db:seed

# 4. Start local development server
npm run dev

# Or build and start production server
npm run build
npm start
```

Visit **[http://localhost:3000](http://localhost:3000)**

---

## 🔐 Credentials & Default Accounts

| Role | Email | Password | Access Surface |
| :--- | :--- | :--- | :--- |
| **Faculty Admin** | `admin@sikshalive.in` | `admin123` | `/admin` (Admin Studio) |
| **Enrolled Scholar** | `student@sikshalive.in` | `student123` | `/dashboard` (Student Portal) |

---

## 🧪 Testing & Quality Assurance

SikshaLive comes with an end-to-end UAT automated audit suite validating seed integrity, JWT cryptography, milestone gates, anti-cheat assessments, and public verification:

```bash
# Run automated UAT test suite
npm test
```

---

## 🚢 Production Deployment

For full production deployment instructions with Neon PostgreSQL, Vercel, Docker, and Cloudflare Stream, see [deployment.md](file:///c:/PROJECTS/Shiksha-LIVE/deployment.md).

```bash
# Deploy with Docker
docker build -t sikshalive:latest .
docker run -p 3000:3000 --env-file .env.production sikshalive:latest
```

---

## 📋 47 Vibe Engineering Checkpoints Compliance

SikshaLive strictly adheres to all 47 engineering standards from Hasan Aboul Hasan's Vibe Engineering guide, including:
- **Planning & Spec**: Pre-planned modular architecture, Zod contract validation.
- **Data Integrity**: Prisma transactions, indexed lookups (`@@index`), N+1 query elimination.
- **Security & RBAC**: Stateless HS256 JWT in `HttpOnly` cookies, bcrypt hashing, XSS/CSRF mitigation, strict admin boundary isolation.
- **Scale**: PgBouncer connection pooling, edge caching, presigned object URLs.
- **Reliability & CI**: Automated GitHub Actions CI workflow, anti-cheat test isolation, and zero mock data.
