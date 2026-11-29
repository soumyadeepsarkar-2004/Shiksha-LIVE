/**
 * @module prisma/seed-data/teams-only-course.ts
 * @description Physics Wallah-style zero-video live batch: JEE Physics Crash Batch 2026.
 */
export const teamsOnlyCourseData = {
  title: "JEE Physics Crash Batch 2026 — Rotational Dynamics & Gravitation",
  slug: "jee-physics-crash-batch-2026",
  batchTag: "LAKSHYA 2026",
  deliveryMode: "TEAMS_ONLY",
  description:
    "Intensive batch delivery featuring live interactive lectures on Microsoft Teams, downloadable formula cheat sheets, and high-yield problem solving. Zero pre-recorded video required.",
  thumbnailUrl: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=800&q=80",
  passingScorePct: 70,
  requiredCompletionPct: 100,
  isPublished: true,
  teamsSchedule: {
    sessionTitle: "Moment of Inertia & Torque Masterclass (Live on Teams)",
    teamsMeetingUrl: "https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_physics_crash%40thread.v2/0",
    scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 3), // Starts in 3 hours
    isActive: true,
    notes: "Have your formula notebook and scientific calculator ready. Q&A will be actively monitored.",
  },
  modules: [
    {
      title: "Rotational Kinematics & Moment of Inertia",
      description: "Angular velocity, acceleration, perpendicular & parallel axis theorems.",
      orderIndex: 0,
      lessons: [
        {
          title: "Live Lecture 01: Angular Displacement & Torque Derivations",
          type: "TEAMS_SESSION",
          orderIndex: 0,
          contentMarkdown:
            "### Live Class Overview\nIn this session, we establish rigid body kinematics, cross products in 3D rotations, and derive the moment of inertia for continuous mass distributions (rods, discs, cylinders).",
          teamsJoinUrl: "https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_physics_crash%40thread.v2/0",
        },
        {
          title: "Lecture 01 Notes & Standard Moments of Inertia CheatSheet",
          type: "STUDY_MATERIAL",
          orderIndex: 1,
          contentMarkdown:
            "### Downloadable PDF Notes\nHandwritten lecture derivations with 18 standard shapes and parallel axis applications.",
          materials: [
            {
              fileName: "Lecture_01_Rotational_Notes.pdf",
              fileUrl: "https://cdn.sikshalive.in/materials/Lecture_01_Rotational_Notes.pdf",
              fileSizeBytes: 1845200, // ~1.8 MB
              mimeType: "application/pdf",
            },
          ],
        },
      ],
    },
    {
      title: "Angular Momentum & Rolling Without Slipping",
      description: "Conservation laws, instantaneous center of zero velocity, and kinetic energy.",
      orderIndex: 1,
      lessons: [
        {
          title: "Live Lecture 02: Pure Rolling on Inclined Surfaces",
          type: "TEAMS_SESSION",
          orderIndex: 0,
          contentMarkdown:
            "### Live Class Overview\nAnalysis of friction in pure rolling motion, torque about contact point, and conservation of angular momentum under non-zero normal forces.",
          teamsJoinUrl: "https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_physics_crash%40thread.v2/0",
        },
        {
          title: "Formula Handout & 25 Solved Problems",
          type: "STUDY_MATERIAL",
          orderIndex: 1,
          contentMarkdown:
            "### Comprehensive Problem Set\n25 curated problems from previous JEE Advanced papers with step-by-step vector solutions.",
          materials: [
            {
              fileName: "Pure_Rolling_25_Solved_Problems.pdf",
              fileUrl: "https://cdn.sikshalive.in/materials/Pure_Rolling_25_Solved_Problems.pdf",
              fileSizeBytes: 2450000, // ~2.4 MB
              mimeType: "application/pdf",
            },
          ],
        },
      ],
    },
    {
      title: "Kepler's Laws & Gravitational Potential",
      description: "Planetary orbits, escape velocity, and binding energy calculations.",
      orderIndex: 2,
      lessons: [
        {
          title: "Live Lecture 03: Gravitational Self-Energy & Satellite Trajectories",
          type: "TEAMS_SESSION",
          orderIndex: 0,
          contentMarkdown:
            "### Live Class Overview\nGravitational field intensity inside hollow and solid spheres, Kepler's 3rd law generalized form, and elliptical orbit velocity transformations.",
          teamsJoinUrl: "https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_physics_crash%40thread.v2/0",
        },
        {
          title: "Gravitation Master Revision Notes",
          type: "STUDY_MATERIAL",
          orderIndex: 1,
          contentMarkdown:
            "### High-Yield Formula Summary\nComplete formula bank covering gravitational potential, escape velocity formulas, and geostationary orbits.",
          materials: [
            {
              fileName: "Gravitation_Master_Summary.pdf",
              fileUrl: "https://cdn.sikshalive.in/materials/Gravitation_Master_Summary.pdf",
              fileSizeBytes: 1250000, // ~1.2 MB
              mimeType: "application/pdf",
            },
          ],
        },
      ],
    },
  ],
  quiz: {
    title: "JEE Physics Rotational Dynamics & Gravitation Final Assessment",
    timeLimitMinutes: 20,
    questions: [
      {
        prompt: "A thin uniform circular disc of mass M and radius R rotates about its central perpendicular axis. What is its moment of inertia?",
        options: ["(1/2) M R²", "(1/4) M R²", "M R²", "(2/5) M R²"],
        correctIndex: 0,
        points: 2,
      },
      {
        prompt: "When a solid sphere and a hollow cylinder of equal mass roll down an inclined plane from rest without slipping, which reaches the bottom first?",
        options: ["Solid sphere", "Hollow cylinder", "Both reach at the same time", "Depends on their radius"],
        correctIndex: 0,
        points: 2,
      },
      {
        prompt: "If the radius of the Earth decreases by 1% without changing its mass, the acceleration due to gravity on its surface will:",
        options: ["Increase by ~2%", "Decrease by ~2%", "Increase by ~1%", "Remain unchanged"],
        correctIndex: 0,
        points: 2,
      },
      {
        prompt: "A satellite orbits the Earth in an elliptical trajectory. Which quantity remains strictly conserved throughout its entire orbit?",
        options: ["Angular momentum about the center of Earth", "Linear momentum", "Kinetic energy", "Gravitational force magnitude"],
        correctIndex: 0,
        points: 2,
      },
      {
        prompt: "What is the escape velocity from the surface of a spherical planet of mass M and radius R?",
        options: ["√(2GM / R)", "√(GM / R)", "2√(GM / R)", "√(GM / 2R)"],
        correctIndex: 0,
        points: 2,
      },
    ],
  },
};
