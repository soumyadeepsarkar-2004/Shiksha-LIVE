/**
 * @module prisma/seed-data/hybrid-recorded-course.ts
 * @description Cloudflare Stream + Microsoft Teams Hybrid Course: Full-Stack Cloud Engineering.
 */
export const hybridCourseData = {
  title: "Full-Stack Cloud Engineering Bootcamp — Next.js, AWS & PostgreSQL",
  slug: "full-stack-cloud-engineering-bootcamp",
  batchTag: "SAMARTH 2026",
  deliveryMode: "RECORDED_AND_LIVE",
  description:
    "Master production-grade modern web development blending Cloudflare Stream high-definition video modules with weekly interactive live doubt-clearing sessions on Microsoft Teams.",
  thumbnailUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
  passingScorePct: 70,
  requiredCompletionPct: 80,
  isPublished: true,
  teamsSchedule: {
    sessionTitle: "Weekly Live Office Hours & Architecture Code Review",
    teamsMeetingUrl: "https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_cloud_bootcamp%40thread.v2/0",
    scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2), // In 2 days
    isActive: true,
    notes: "Bring your pull requests and system design questions. Live debugging and Q&A.",
  },
  modules: [
    {
      title: "Module 1: Next.js 14 App Router & Stateless JWT Architecture",
      description: "Edge middleware, React Server Components, and RBAC security invariants.",
      orderIndex: 0,
      lessons: [
        {
          title: "Lecture 01: Next.js App Router Architecture & Edge Middleware",
          type: "VIDEO",
          orderIndex: 0,
          streamVideoUid: "ea95132c15732412d22c147645f27a3c",
          videoDurationSec: 2450,
          contentMarkdown:
            "### Architectural Overview\nIn this lecture, we dissect Next.js 14 App Router boundaries, zero-latency Edge Middleware execution, and stateless cryptographic JWT verification using `jose`.",
        },
        {
          title: "Architecture Blueprint & Edge Middleware Code Walkthrough",
          type: "STUDY_MATERIAL",
          orderIndex: 1,
          contentMarkdown:
            "### Reference Documentation\nProduction architectural diagrams, RBAC routing rules, and HTTP-only cookie security configurations.",
          materials: [
            {
              fileName: "Nextjs_App_Router_Architecture.pdf",
              fileUrl: "https://cdn.sikshalive.online/materials/Nextjs_App_Router_Architecture.pdf",
              fileSizeBytes: 2100000,
              mimeType: "application/pdf",
            },
          ],
        },
      ],
    },
    {
      title: "Module 2: Serverless Database Scaling & Connection Pooling",
      description: "Prisma ORM transactions, Neon connection poolers, and PostgreSQL 3NF schemas.",
      orderIndex: 1,
      lessons: [
        {
          title: "Lecture 02: Bounded Connection Pooling & High Concurrency",
          type: "VIDEO",
          orderIndex: 0,
          streamVideoUid: "ea95132c15732412d22c147645f27a3c",
          videoDurationSec: 3100,
          contentMarkdown:
            "### Database Engineering Deep Dive\nHow to prevent max connection exhaustion during 10,000-student traffic surges using PgBouncer and serverless connection pooling.",
        },
        {
          title: "Live Doubt Clearing & System Design Check-In (Microsoft Teams)",
          type: "TEAMS_SESSION",
          orderIndex: 1,
          teamsJoinUrl: "https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_cloud_bootcamp%40thread.v2/0",
          contentMarkdown:
            "### Weekly Live Session\nInteractive architectural Q&A discussing database transactions, deadlock prevention, and RDS Graviton cost optimization.",
        },
      ],
    },
    {
      title: "Module 3: Cloudflare Stream DRM & Presigned CloudFront Storage",
      description: "Signed playback tokens, RS256 JWKs, and tamper-resistant credentials.",
      orderIndex: 2,
      lessons: [
        {
          title: "Lecture 03: Video DRM & RS256 Token Minting",
          type: "VIDEO",
          orderIndex: 0,
          streamVideoUid: "ea95132c15732412d22c147645f27a3c",
          videoDurationSec: 2800,
          contentMarkdown:
            "### Security Implementation\nMinting RS256 tokens locally on the server in <1ms without round-trip latency to prevent lecture re-hosting.",
        },
        {
          title: "Production Deployment Runbook & AWS Budgets Guardrails",
          type: "STUDY_MATERIAL",
          orderIndex: 1,
          contentMarkdown:
            "### Deployment Reference\nStep-by-step checklist for AWS Amplify, RDS db.t4g.micro, CloudFront, and custom domain ACM SSL certificates.",
          materials: [
            {
              fileName: "AWS_Production_Deployment_Runbook.pdf",
              fileUrl: "https://cdn.sikshalive.online/materials/AWS_Production_Deployment_Runbook.pdf",
              fileSizeBytes: 1950000,
              mimeType: "application/pdf",
            },
          ],
        },
      ],
    },
  ],
  quiz: {
    title: "Full-Stack Cloud Engineering Certification Assessment",
    timeLimitMinutes: 25,
    questions: [
      {
        prompt: "Why should video lecture binaries NOT be stored in standard Amazon S3 buckets fronted by standard CloudFront?",
        options: [
          "Video egress bandwidth fees quickly exceed cloud budget ceilings compared to dedicated video SaaS like Cloudflare Stream",
          "S3 does not support files larger than 100 MB",
          "CloudFront cannot serve HLS playlists",
          "Next.js cannot stream video from AWS",
        ],
        correctIndex: 0,
        points: 2,
      },
      {
        prompt: "How does a bounded connection pool prevent PostgreSQL connection exhaustion on small instances (like db.t4g.micro)?",
        options: [
          "It caps concurrent open connections per worker and queues excess queries instead of spawning unbounded threads",
          "It converts relational tables into flat files",
          "It disables SQL transactions completely",
          "It bypasses authentication checks",
        ],
        correctIndex: 0,
        points: 2,
      },
      {
        prompt: "In Next.js Edge Middleware, which cookie configuration provides the strongest defense against XSS token harvesting?",
        options: [
          "HttpOnly, Secure, SameSite=Lax",
          "LocalStorage with base64 encoding",
          "SessionStorage with window.crypto",
          "Document.cookie without attributes",
        ],
        correctIndex: 0,
        points: 2,
      },
      {
        prompt: "To prevent students from inspecting quiz answer keys in browser DevTools before submitting, the backend must:",
        options: [
          "Omit the correctIndex property from question objects when returning active test payloads",
          "Minify the JavaScript bundle in production",
          "Disable browser DevTools via JavaScript",
          "Encode correctIndex with Base64",
        ],
        correctIndex: 0,
        points: 2,
      },
      {
        prompt: "What is the primary benefit of generating Cloudflare Stream playback JWTs using a local RSA private JWK?",
        options: [
          "It eliminates external network latency, generating signed playback tokens in <1ms without calling Cloudflare APIs",
          "It allows offline video viewing without an internet connection",
          "It removes the need for HTTPS",
          "It compresses 4K video files automatically",
        ],
        correctIndex: 0,
        points: 2,
      },
    ],
  },
};
