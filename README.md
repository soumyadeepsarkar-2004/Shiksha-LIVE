# SikshaLive — Hybrid EdTech Platform

> Blending Coursera-style structured syllabus progression with Physics Wallah interactive live batch delivery on Microsoft Teams.

## Features

- **Dual Panels**:
  - **Student Portal**:
    - Filterable Course & Batch Catalog (`/courses`, `/courses/[slug]`)
    - Personalized Learning Dashboard with pinned Live Microsoft Teams Classrooms (`/dashboard`)
    - Split-screen Course Player with collapsible syllabus drawer & adaptive stage (`/learn/[courseId]`)
    - Timed Proctored Assessment Arena with anti-cheat protections (`/learn/[courseId]/test`)
    - High-resolution A4 landscape printable Certificate of Completion (`/certificates/[certId]`)
    - Public Credential Verification portal for employers (`/verify/[certId]`)
  - **Admin Studio**:
    - Telemetry KPIs: Courses count, delivery mode split, enrollments, certificates (`/admin`)
    - Course Creation Wizard with auto-scaffolded modules (`/admin/courses/new`)
    - Unified 4-tab Course Studio: Settings, Teams Live Scheduler, Drag-and-Drop Curriculum Builder, MCQ Quiz Builder (`/admin/courses/[id]`)
    - Enrollments & Credential Ledger (`/admin/students`)
- **Cost & Scale Engineering**:
  - Engineered to run on **100% free-tier services** (Vercel + Neon PostgreSQL with PgBouncer connection pooling + Cloudflare R2 / Stream)
  - Easily handles **100–200 concurrent active users** without database connection pool exhaustion or high cloud bills.

## Quick Start

```bash
# 1. Install dependencies (if not already installed)
npm install

# 2. Run deterministic database seed
npm run db:seed

# 3. Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### Demo Accounts
- **Admin**: `admin@sikshalive.in` / `admin123`
- **Student**: `student@sikshalive.in` / `student123`
