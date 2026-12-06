<div align="center">
  <img src="./public/brand/sikshalive-mark.svg" alt="SikshaLive Logo" width="84" height="84" />
  <h1>SikshaLive</h1>
  <p><strong>Live Academic Cohorts &amp; Open-Source Learning Infrastructure</strong></p>
  <p>
    Uniting structured modular syllabi, HD classrooms, 2-way instructor query chat, proctored assessments, and verifiable digital credentials in a clean Forest &amp; Mint design system.
  </p>

  <p>
    <a href="https://sikshalive.online"><strong>Live Platform</strong></a> &bull;
    <a href="https://soumyadeepsarkar-2004.github.io/Shiksha-LIVE/"><strong>Documentation Portal (GitHub Pages)</strong></a> &bull;
    <a href="./CONTRIBUTING.md"><strong>Contribute</strong></a> &bull;
    <a href="./SECURITY.md"><strong>Security Policy</strong></a>
  </p>

  <p>
    <a href="https://github.com/soumyadeepsarkar-2004/Shiksha-LIVE/actions/workflows/ci.yml">
      <img src="https://github.com/soumyadeepsarkar-2004/Shiksha-LIVE/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI Status" />
    </a>
    <a href="https://soumyadeepsarkar-2004.github.io/Shiksha-LIVE/">
      <img src="https://img.shields.io/badge/Docs-GitHub%20Pages-084036?logo=githubpages&logoColor=8EF3B8" alt="GitHub Pages Docs" />
    </a>
    <a href="./LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-8EF3B8?labelColor=084036" alt="MIT License" />
    </a>
    <img src="https://img.shields.io/badge/Next.js-14-084036?logo=nextdotjs&logoColor=8EF3B8" alt="Next.js 14" />
    <img src="https://img.shields.io/badge/TypeScript-5-084036?logo=typescript&logoColor=8EF3B8" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Prisma-PostgreSQL%20%2F%20SQLite-084036?logo=prisma&logoColor=8EF3B8" alt="Prisma" />
  </p>
</div>

---

## Product Visuals & Theme Showcase

Crafted around SikshaLive's editorial **Forest Teal (`#084036`)**, **Mint Whisper (`#8EF3B8`)**, **Warm Cream (`#F3F2E7`)**, and **Ivory (`#FAFBF8`)** interface system.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/assets/sikshalive-home.png" alt="SikshaLive Live Cohort Landing & Preview" width="100%" />
      <br /><sub><strong>Landing &amp; Live Cohort Overview</strong> — Hero workspace &amp; mastery progress</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/assets/sikshalive-id-card.png" alt="SikshaLive Scholar ID Card Studio" width="100%" />
      <br /><sub><strong>Scholar ID Card &amp; Badge Studio</strong> — Real-time PNG, JPG, WebP &amp; SVG export</sub>
    </td>
  </tr>
</table>

---

## System Infrastructure & Architecture

SikshaLive separates public client surfaces, Edge security enforcement, domain services, and persistence behind strict Next.js App Router boundaries:

```mermaid
flowchart LR
  User["Scholar / Instructor Browser"] --> Edge["Next.js Edge Middleware\n(CSRF Origin Check + JWT RBAC Guard)"]
  Edge --> Portal["Student Portal & Course Player\n(/courses, /learn, /id-card, /verify)"]
  Edge --> Studio["Admin Curriculum Studio\n(/admin, /admin/queries, /admin/operations)"]
  Portal & Studio --> Services["Application Services\n(Auth PKCE, ALTCHA PoW, Razorpay HMAC, Notifications, Email)"]
  Services --> DB[("Prisma ORM\nPostgreSQL in Prod / SQLite Local")]
  Services --> Cloud["Cloud Infrastructure\n(Vercel Hobby + Private Blob, Neon DB, Upstash Redis, Cloudflare DNS, Resend + Hostinger Mail, PostHog)"]
```

---

## Core Services & Functionality

### Learning & Classroom Engine
- **Modular Course Catalog & Workspace**: Browse structured courses, track real consecutive calendar-day study streaks, complete Daily Practice Problems (DPPs), and export timestamped Markdown lecture notes.
- **Direct 2-Way Instructor Query Chat**: Enrolled students ask lesson-pinned questions inside `/learn/[courseId]` and exchange follow-up chat messages directly with instructors in `/admin/queries`, backed by `CourseDoubt` and `CourseDoubtMessage`.

### Identity, Access & Verification
- **Unified Authentication & Bot Protection**: Seamless **Google OAuth 2.0 (`S256` PKCE)** alongside `bcryptjs` email/password sign-in, converging on tamper-proof `HttpOnly`, `SameSite=Lax` HS256 JWT sessions (`siksha_session`) with Upstash Redis revocation caching and **self-hosted MIT ALTCHA Proof-of-Work** protection (plus Redis token replay guard) on auth and contact endpoints.
- **Anti-Cheat CBT & Cryptographic Credentials**: Timed examinations strip answer keys (`correctIndex`) before client delivery, grade atomically server-side, and mint verifiable certificates (`SL-2026-...`) with public lookup at `/verify`.

### Commerce, Telemetry & Onboarding UX
- **Signature-Verified Checkout**: Idempotent checkout (`Razorpay` & `Stripe` adapters) syncs active course prices and verifies webhook HMAC signatures plus captured amount/currency before unlocking access.
- **Event Notifications, Email & Monitoring**: Persistent PostgreSQL notification bell alerts, **Resend SMTP + Hostinger** business email (`admin@sikshalive.online` / `contact@sikshalive.online`), and **PostHog** client/server exception tracking (`posthog-js` + `posthog-node` via `/ingest`).
- **Compliance & First-Time Experience**: MSME Udyam registration support (`NEXT_PUBLIC_UDYAM_REG_NO`), built-in Cookie Policy consent banner (`/privacy`, `/terms`, `/refund-policy`), and a reload-safe 4-step **Welcome Walkthrough**.

---

## Quick Start for Contributors

Run SikshaLive locally with zero cloud credentials required (SQLite `dev.db`):

```bash
git clone https://github.com/soumyadeepsarkar-2004/Shiksha-LIVE.git
cd Shiksha-LIVE
cp .env.example .env
npm ci
npx prisma db push
npm run db:seed
npm run dev
```

Verify every check before opening a Pull Request:

```bash
npx tsc --noEmit && npm run lint && npm run build && npm test
```

---

## Documentation Portal

Explore full engineering guides on our deployed **GitHub Pages Documentation Site**:

- **[SikshaLive Docs Portal](https://soumyadeepsarkar-2004.github.io/Shiksha-LIVE/)** *(GitHub Pages)*
- [Production Deployment Guide](./docs/DEPLOYMENT.md)
- [Cloudflare Edge & Zero-Trust Blueprint](./docs/CLOUDFLARE_SECURITY_BLUEPRINT.md)
- [Operations & Docker Runbook](./deployment.md)

---

## Collaborative Roadmap & Governance

Future enhancements welcome from open-source collaborators include custom-domain SPF/DKIM email templates, cohort peer study rooms, and expanded visual regression testing.

- **Contributing**: See [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
- **Security**: Read [SECURITY.md](./SECURITY.md) to report vulnerabilities privately via GitHub Security Advisories.

---

<div align="center">
  Released under the <a href="./LICENSE">MIT License</a>.
</div>
