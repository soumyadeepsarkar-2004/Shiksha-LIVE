/**
 * @module prisma/seed.ts
 * @description Production seed orchestrator for SikshaLive.
 * Populates deterministic credentials (admin@sikshalive.in, student@sikshalive.in),
 * along with 3 flagship Coursera + Physics Wallah hybrid courses equipped with
 * modular weekly syllabi, Teams live schedules, DPP problem sets, and CBT quizzes.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Initializing SikshaLive production database...");

  // 1. Seed Deterministic Users
  const adminPasswordHash = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@sikshalive.in" },
    update: {
      fullName: "SikshaLive Admin",
      role: "ADMIN",
      passwordHash: adminPasswordHash,
    },
    create: {
      email: "admin@sikshalive.in",
      fullName: "SikshaLive Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });
  console.log(`✅ Admin ready: ${admin.email}`);

  const studentPasswordHash = await bcrypt.hash("student123", 12);
  const student = await prisma.user.upsert({
    where: { email: "student@sikshalive.in" },
    update: {
      fullName: "Aarav Sharma",
      role: "STUDENT",
      passwordHash: studentPasswordHash,
    },
    create: {
      email: "student@sikshalive.in",
      fullName: "Aarav Sharma",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
    },
  });
  console.log(`✅ Student ready: ${student.email}`);

  // 2. Seed Flagship Course 1: Full-Stack Next.js 14 & Distributed Systems (Batch: Lakshya 2026)
  const course1 = await prisma.course.upsert({
    where: { slug: "nextjs-distributed-systems" },
    update: {
      title: "Full-Stack Next.js 14 & Distributed Systems Mastery",
      batchTag: "Lakshya 2026",
      description: "Master enterprise web architectures, server-driven UI, distributed Redis caching, WebSocket streaming, and production Docker containerization.",
      deliveryMode: "RECORDED_AND_LIVE",
      isPublished: true,
      passingScorePct: 70,
      requiredCompletionPct: 60,
    },
    create: {
      slug: "nextjs-distributed-systems",
      title: "Full-Stack Next.js 14 & Distributed Systems Mastery",
      batchTag: "Lakshya 2026",
      description: "Master enterprise web architectures, server-driven UI, distributed Redis caching, WebSocket streaming, and production Docker containerization.",
      deliveryMode: "RECORDED_AND_LIVE",
      isPublished: true,
      passingScorePct: 70,
      requiredCompletionPct: 60,
    },
  });

  // Teams Live Schedule for Course 1
  await prisma.teamsSchedule.upsert({
    where: { courseId: course1.id },
    update: {
      sessionTitle: "Weekly Live Systems Architecture Review & Code Teardown",
      teamsMeetingUrl: "https://teams.microsoft.com/l/meetup-join/siksha-fullstack-2026",
      isActive: true,
      notes: "Every Saturday 7:00 PM IST. Interactive debugging of distributed caching & event queues.",
      scheduledAt: new Date(Date.now() + 86400000 * 2),
    },
    create: {
      courseId: course1.id,
      sessionTitle: "Weekly Live Systems Architecture Review & Code Teardown",
      teamsMeetingUrl: "https://teams.microsoft.com/l/meetup-join/siksha-fullstack-2026",
      isActive: true,
      notes: "Every Saturday 7:00 PM IST. Interactive debugging of distributed caching & event queues.",
      scheduledAt: new Date(Date.now() + 86400000 * 2),
    },
  });

  // Modules & Lessons for Course 1
  const mod1 = await prisma.module.upsert({
    where: { id: `mod-c1-1` },
    update: {
      title: "Week 1: Next.js App Router & Distributed State",
      orderIndex: 1,
      description: "Deep dive into Server Components, Server Actions, streaming SSR, and edge middleware.",
    },
    create: {
      id: `mod-c1-1`,
      courseId: course1.id,
      title: "Week 1: Next.js App Router & Distributed State",
      orderIndex: 1,
      description: "Deep dive into Server Components, Server Actions, streaming SSR, and edge middleware.",
    },
  });

  const lesson1 = await prisma.lessonItem.upsert({
    where: { id: `les-c1-1` },
    update: {
      title: "1.1 Architectural Foundations: React Server Components & Hydration Boundary",
      type: "VIDEO",
      orderIndex: 1,
      videoDurationSec: 1420,
      streamVideoUid: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      contentMarkdown: "### Key Takeaways\n- RSC payloads stream serialized component trees over HTTP without shipping bundle JS.\n- Hydration occurs only at `'use client'` leaf boundaries, dramatically reducing Time to Interactive (TTI).",
    },
    create: {
      id: `les-c1-1`,
      moduleId: mod1.id,
      title: "1.1 Architectural Foundations: React Server Components & Hydration Boundary",
      type: "VIDEO",
      orderIndex: 1,
      videoDurationSec: 1420,
      streamVideoUid: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      contentMarkdown: "### Key Takeaways\n- RSC payloads stream serialized component trees over HTTP without shipping bundle JS.\n- Hydration occurs only at `'use client'` leaf boundaries, dramatically reducing Time to Interactive (TTI).",
    },
  });

  const lesson2 = await prisma.lessonItem.upsert({
    where: { id: `les-c1-2` },
    update: {
      title: "1.2 Daily Practice Problems (DPP): Edge Middleware & Cookie Security",
      type: "STUDY_MATERIAL",
      orderIndex: 2,
      contentMarkdown: "### DPP Sheet #01: Edge Cryptography\nSolve all 5 algorithmic questions on JWT tampering defense and HMAC verification before joining Saturday's live review.",
    },
    create: {
      id: `les-c1-2`,
      moduleId: mod1.id,
      title: "1.2 Daily Practice Problems (DPP): Edge Middleware & Cookie Security",
      type: "STUDY_MATERIAL",
      orderIndex: 2,
      contentMarkdown: "### DPP Sheet #01: Edge Cryptography\nSolve all 5 algorithmic questions on JWT tampering defense and HMAC verification before joining Saturday's live review.",
    },
  });

  const mod2 = await prisma.module.upsert({
    where: { id: `mod-c1-2` },
    update: {
      title: "Week 2: Distributed Caching & Real-Time Sync",
      orderIndex: 2,
      description: "Distributed locks, Redis pub/sub, WebSockets, and database read-replicas.",
    },
    create: {
      id: `mod-c1-2`,
      courseId: course1.id,
      title: "Week 2: Distributed Caching & Real-Time Sync",
      orderIndex: 2,
      description: "Distributed locks, Redis pub/sub, WebSockets, and database read-replicas.",
    },
  });

  const lesson3 = await prisma.lessonItem.upsert({
    where: { id: `les-c1-3` },
    update: {
      title: "2.1 Live Masterclass: High-Throughput WebSocket Broadcasts with Redis",
      type: "TEAMS_SESSION",
      orderIndex: 1,
      teamsJoinUrl: "https://teams.microsoft.com/l/meetup-join/siksha-fullstack-2026",
      teamsSessionAt: new Date(Date.now() + 86400000 * 3),
      contentMarkdown: "### Live Session Agenda\n- Benchmarking 100k concurrent client socket connections.\n- Mitigating head-of-line blocking and failover topology.",
    },
    create: {
      id: `les-c1-3`,
      moduleId: mod2.id,
      title: "2.1 Live Masterclass: High-Throughput WebSocket Broadcasts with Redis",
      type: "TEAMS_SESSION",
      orderIndex: 1,
      teamsJoinUrl: "https://teams.microsoft.com/l/meetup-join/siksha-fullstack-2026",
      teamsSessionAt: new Date(Date.now() + 86400000 * 3),
      contentMarkdown: "### Live Session Agenda\n- Benchmarking 100k concurrent client socket connections.\n- Mitigating head-of-line blocking and failover topology.",
    },
  });

  // Quiz for Course 1
  const quiz1 = await prisma.quiz.upsert({
    where: { courseId: course1.id },
    update: {
      title: "Full-Stack & Systems Architecture Certification Examination",
      timeLimitMinutes: 20,
      isEnabled: true,
    },
    create: {
      courseId: course1.id,
      title: "Full-Stack & Systems Architecture Certification Examination",
      timeLimitMinutes: 20,
      isEnabled: true,
    },
  });

  // Questions for Quiz 1
  await prisma.question.deleteMany({ where: { quizId: quiz1.id } });
  await prisma.question.createMany({
    data: [
      {
        quizId: quiz1.id,
        prompt: "Why do React Server Components (RSC) significantly reduce client bundle payload?",
        options: JSON.stringify([
          "They compile directly to WebAssembly bytecode executed in workers",
          "Their dependencies remain entirely on the server and are serialized to a JSON stream",
          "They disable all CSS styling and render plain browser HTML tags",
          "They automatically compress images using lossy AVIF compression",
        ]),
        correctIndex: 1,
        points: 25,
        orderIndex: 1,
      },
      {
        quizId: quiz1.id,
        prompt: "What is the primary architectural purpose of an Edge Middleware in Next.js?",
        options: JSON.stringify([
          "To render heavyweight 3D WebGL scenes on the client GPU",
          "To execute lightweight request routing, JWT validation, and rewrites near the user before cache hits",
          "To run database migrations and generate SQLite schema files",
          "To stream multi-gigabyte video files directly from local storage",
        ]),
        correctIndex: 1,
        points: 25,
        orderIndex: 2,
      },
      {
        quizId: quiz1.id,
        prompt: "Which Redis data structure is ideal for tracking sliding-window rate limits?",
        options: JSON.stringify([
          "Sorted Sets (ZSET) scored by epoch timestamps",
          "Unordered String keys with EXPIRE 60s",
          "HyperLogLog approximate cardinality counters",
          "Bitmaps with modulo hashing",
        ]),
        correctIndex: 0,
        points: 25,
        orderIndex: 3,
      },
      {
        quizId: quiz1.id,
        prompt: "In distributed database replication, what does the CAP theorem establish?",
        options: JSON.stringify([
          "A system can provide all three: Consistency, Availability, and Partition Tolerance simultaneously",
          "Under network partitions, a distributed system must trade off between Consistency and Availability",
          "Performance is strictly proportional to CPU cache line size",
          "Transactions can only use Optimistic Concurrency Control",
        ]),
        correctIndex: 1,
        points: 25,
        orderIndex: 4,
      },
    ],
  });

  // 3. Seed Flagship Course 2: Advanced Data Structures & Concurrency (Batch: Arjuna 2026)
  const course2 = await prisma.course.upsert({
    where: { slug: "advanced-dsa-concurrency" },
    update: {
      title: "Advanced Data Structures & High-Concurrency Systems",
      batchTag: "Arjuna 2026",
      description: "Solve hard algorithmic problems: B-Trees, LSM-Trees, Graph Flow Networks, Lock-Free Ring Buffers, and Parallel Multithreading.",
      deliveryMode: "RECORDED_AND_LIVE",
      isPublished: true,
      passingScorePct: 75,
      requiredCompletionPct: 50,
    },
    create: {
      slug: "advanced-dsa-concurrency",
      title: "Advanced Data Structures & High-Concurrency Systems",
      batchTag: "Arjuna 2026",
      description: "Solve hard algorithmic problems: B-Trees, LSM-Trees, Graph Flow Networks, Lock-Free Ring Buffers, and Parallel Multithreading.",
      deliveryMode: "RECORDED_AND_LIVE",
      isPublished: true,
      passingScorePct: 75,
      requiredCompletionPct: 50,
    },
  });

  await prisma.teamsSchedule.upsert({
    where: { courseId: course2.id },
    update: {
      sessionTitle: "Weekly Live Concurrency & Algorithmic Problem Solving",
      teamsMeetingUrl: "https://teams.microsoft.com/l/meetup-join/siksha-dsa-2026",
      isActive: true,
      notes: "Every Sunday 6:00 PM IST. Live coding of lock-free queue benchmarks.",
      scheduledAt: new Date(Date.now() + 86400000 * 4),
    },
    create: {
      courseId: course2.id,
      sessionTitle: "Weekly Live Concurrency & Algorithmic Problem Solving",
      teamsMeetingUrl: "https://teams.microsoft.com/l/meetup-join/siksha-dsa-2026",
      isActive: true,
      notes: "Every Sunday 6:00 PM IST. Live coding of lock-free queue benchmarks.",
      scheduledAt: new Date(Date.now() + 86400000 * 4),
    },
  });

  const mod2_1 = await prisma.module.upsert({
    where: { id: `mod-c2-1` },
    update: {
      title: "Week 1: Advanced Tree Architectures & Range Queries",
      orderIndex: 1,
      description: "Segment Trees, Fenwick Trees, Treaps, and Persistent Data Structures.",
    },
    create: {
      id: `mod-c2-1`,
      courseId: course2.id,
      title: "Week 1: Advanced Tree Architectures & Range Queries",
      orderIndex: 1,
      description: "Segment Trees, Fenwick Trees, Treaps, and Persistent Data Structures.",
    },
  });

  await prisma.lessonItem.upsert({
    where: { id: `les-c2-1` },
    update: {
      title: "1.1 Persistent Segment Trees with Lazy Propagation",
      type: "VIDEO",
      orderIndex: 1,
      videoDurationSec: 1800,
      streamVideoUid: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      contentMarkdown: "### Algorithm Walkthrough\n- Cloning only modified logarithmic paths to achieve immutable O(log N) updates.\n- Applications in versioned databases and financial time-series.",
    },
    create: {
      id: `les-c2-1`,
      moduleId: mod2_1.id,
      title: "1.1 Persistent Segment Trees with Lazy Propagation",
      type: "VIDEO",
      orderIndex: 1,
      videoDurationSec: 1800,
      streamVideoUid: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      contentMarkdown: "### Algorithm Walkthrough\n- Cloning only modified logarithmic paths to achieve immutable O(log N) updates.\n- Applications in versioned databases and financial time-series.",
    },
  });

  // Quiz for Course 2
  const quiz2 = await prisma.quiz.upsert({
    where: { courseId: course2.id },
    update: {
      title: "Advanced Algorithms & Concurrency CBT Evaluation",
      timeLimitMinutes: 25,
      isEnabled: true,
    },
    create: {
      courseId: course2.id,
      title: "Advanced Algorithms & Concurrency CBT Evaluation",
      timeLimitMinutes: 25,
      isEnabled: true,
    },
  });

  await prisma.question.deleteMany({ where: { quizId: quiz2.id } });
  await prisma.question.createMany({
    data: [
      {
        quizId: quiz2.id,
        prompt: "What is the worst-case time complexity of point query in a persistent segment tree of size N?",
        options: JSON.stringify(["O(1)", "O(log N)", "O(N)", "O(N log N)"]),
        correctIndex: 1,
        points: 50,
        orderIndex: 1,
      },
      {
        quizId: quiz2.id,
        prompt: "Which hardware instruction is primarily used to implement lock-free compare-and-swap algorithms?",
        options: JSON.stringify(["CMPXCHG", "RDTSC", "CPUID", "POPCNT"]),
        correctIndex: 0,
        points: 50,
        orderIndex: 2,
      },
    ],
  });

  // 4. Seed Flagship Course 3: Advanced Quantum Mechanics (Batch: Apex 2026)
  const course3 = await prisma.course.upsert({
    where: { slug: "quantum-mechanics-engineers" },
    update: {
      title: "Advanced Theoretical Physics & Wave Mechanics",
      batchTag: "Apex 2026",
      description: "Rigorous mathematical formulation: Schrödinger Wave Equations, Quantum Tunneling, Harmonic Oscillators, and Operator Algebra.",
      deliveryMode: "RECORDED_AND_LIVE",
      isPublished: true,
      passingScorePct: 70,
      requiredCompletionPct: 50,
    },
    create: {
      slug: "quantum-mechanics-engineers",
      title: "Advanced Theoretical Physics & Wave Mechanics",
      batchTag: "Apex 2026",
      description: "Rigorous mathematical formulation: Schrödinger Wave Equations, Quantum Tunneling, Harmonic Oscillators, and Operator Algebra.",
      deliveryMode: "RECORDED_AND_LIVE",
      isPublished: true,
      passingScorePct: 70,
      requiredCompletionPct: 50,
    },
  });

  await prisma.teamsSchedule.upsert({
    where: { courseId: course3.id },
    update: {
      sessionTitle: "Weekly Live Quantum Mechanics Derivations & Kota DPP Solutions",
      teamsMeetingUrl: "https://teams.microsoft.com/l/meetup-join/siksha-physics-2026",
      isActive: true,
      notes: "Every Friday 8:00 PM IST. Problem sets on boundary conditions & spherical harmonics.",
      scheduledAt: new Date(Date.now() + 86400000 * 5),
    },
    create: {
      courseId: course3.id,
      sessionTitle: "Weekly Live Quantum Mechanics Derivations & Kota DPP Solutions",
      teamsMeetingUrl: "https://teams.microsoft.com/l/meetup-join/siksha-physics-2026",
      isActive: true,
      notes: "Every Friday 8:00 PM IST. Problem sets on boundary conditions & spherical harmonics.",
      scheduledAt: new Date(Date.now() + 86400000 * 5),
    },
  });

  const mod3_1 = await prisma.module.upsert({
    where: { id: `mod-c3-1` },
    update: {
      title: "Week 1: Wave Mechanics & Probability Density",
      orderIndex: 1,
      description: "Schrödinger's Equation, Born interpretation, and 1D potential wells.",
    },
    create: {
      id: `mod-c3-1`,
      courseId: course3.id,
      title: "Week 1: Wave Mechanics & Probability Density",
      orderIndex: 1,
      description: "Schrödinger's Equation, Born interpretation, and 1D potential wells.",
    },
  });

  await prisma.lessonItem.upsert({
    where: { id: `les-c3-1` },
    update: {
      title: "1.1 Derivation of Time-Dependent Schrödinger Wave Equation",
      type: "VIDEO",
      orderIndex: 1,
      videoDurationSec: 2100,
      streamVideoUid: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
      contentMarkdown: "### Mathematical Derivation\n- Conservation of total mechanical energy: $\\hat{H}\\Psi = E\\Psi$.\n- Boundary constraints and continuity equations across finite barriers.",
    },
    create: {
      id: `les-c3-1`,
      moduleId: mod3_1.id,
      title: "1.1 Derivation of Time-Dependent Schrödinger Wave Equation",
      type: "VIDEO",
      orderIndex: 1,
      videoDurationSec: 2100,
      streamVideoUid: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
      contentMarkdown: "### Mathematical Derivation\n- Conservation of total mechanical energy: $\\hat{H}\\Psi = E\\Psi$.\n- Boundary constraints and continuity equations across finite barriers.",
    },
  });

  // Quiz for Course 3
  const quiz3 = await prisma.quiz.upsert({
    where: { courseId: course3.id },
    update: {
      title: "Quantum Mechanics & Wave Mechanics Diagnostic Assessment",
      timeLimitMinutes: 20,
      isEnabled: true,
    },
    create: {
      courseId: course3.id,
      title: "Quantum Mechanics & Wave Mechanics Diagnostic Assessment",
      timeLimitMinutes: 20,
      isEnabled: true,
    },
  });

  await prisma.question.deleteMany({ where: { quizId: quiz3.id } });
  await prisma.question.createMany({
    data: [
      {
        quizId: quiz3.id,
        prompt: "What does the square of the modulus of a quantum wave function |Ψ(x,t)|² represent?",
        options: JSON.stringify([
          "Instantaneous kinetic energy density",
          "Probability density of finding the particle at position x at time t",
          "The mechanical stress on the potential well wall",
          "The phase velocity of the de Broglie envelope",
        ]),
        correctIndex: 1,
        points: 50,
        orderIndex: 1,
      },
      {
        quizId: quiz3.id,
        prompt: "For an infinite square well of width L, the energy eigenvalues scale as:",
        options: JSON.stringify(["n", "n²", "1/n", "√n"]),
        correctIndex: 1,
        points: 50,
        orderIndex: 2,
      },
    ],
  });

  // 5. Enroll Student User in Course 1 with active progress
  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: student.id,
        courseId: course1.id,
      },
    },
    update: {
      progressPct: 33,
      lastLessonId: lesson1.id,
    },
    create: {
      userId: student.id,
      courseId: course1.id,
      progressPct: 33,
      lastLessonId: lesson1.id,
    },
  });

  await prisma.lessonProgress.upsert({
    where: {
      userId_lessonItemId: {
        userId: student.id,
        lessonItemId: lesson1.id,
      },
    },
    update: {
      isCompleted: true,
      completedAt: new Date(),
    },
    create: {
      userId: student.id,
      lessonItemId: lesson1.id,
      isCompleted: true,
      completedAt: new Date(),
    },
  });

  console.log("🚀 SikshaLive production database fully seeded with 3 flagship cohorts and active student enrollment!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
