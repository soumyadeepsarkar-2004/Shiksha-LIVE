# Contributing to SikshaLive

Welcome! We appreciate bug fixes, UI improvements, documentation updates, and test additions from the open-source community.

## Local Development Setup

You do **not** need production secrets (Neon Postgres, Razorpay live keys, or production OAuth secrets) to run and test SikshaLive locally.

```bash
# 1. Fork and clone the repository
git clone https://github.com/<your-username>/Shiksha-LIVE.git
cd Shiksha-LIVE

# 2. Create a local .env from .env.example
cp .env.example .env

# 3. Install dependencies and initialize local SQLite database
npm ci
npx prisma db push
npm run db:seed

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Before Opening a Pull Request

Every PR must pass type-checking, linting, production build, and automated UAT/Journey security suites cleanly:

```bash
npx tsc --noEmit
npm run lint
npm run build
npm start   # in another terminal, run: npm test
```

## Architecture & Security Guidelines for Contributors

- **Strict RBAC Isolation**: Never expose `/admin/*` endpoints, student emails, or unpublished courses to public or `STUDENT`-scoped responses.
- **No Unvalidated URLs or Uploads**: Use `isSafeExternalUrl` and `validateMagicBytes` from `src/lib/security.ts` for any external redirects or file uploads.
- **Zero Committed Secrets**: `.env`, `.env.local`, and `*.db` files are gitignored. Never hardcode real credentials, client secrets, or database URIs.
- **Database Schema Changes**: Keep both `prisma/schema.prisma` (SQLite) and `prisma/postgresql/schema.prisma` (+ versioned SQL migrations under `prisma/postgresql/migrations/`) in sync.
- **Design System**: Preserve SikshaLive's Forest Teal (`#084036`), Mint (`#8EF3B8`), Warm Cream (`#F3F2E7`), and Clean Ivory (`#FAFBF8`) visual tokens.

## Reporting Security Issues

Never post security bugs in public issues or PRs. Follow [SECURITY.md](./SECURITY.md) to submit a private Security Advisory.
