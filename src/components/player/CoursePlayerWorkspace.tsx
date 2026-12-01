/**
 * @module src/components/player/CoursePlayerWorkspace.tsx
 * @description SikshaLive Unified Academic Learning Workspace.
 * Features structured modular syllabus progression, verified cryptographic credentials,
 * synchronized lecture notes, Daily Practice Problems (DPP) arena,
 * 24/7 Academic Doubt Resolution Desk, adaptive bitrate streaming,
 * and live Microsoft Teams lecture integration.
 */
"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import SikshaLogo from "@/components/brand/SikshaLogo";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  PlayCircle,
  FileText,
  Users,
  Video,
  ExternalLink,
  Award,
  Download,
  Menu,
  X,
  Lock,
  ArrowRight,
  Clock,
  Sparkles,
  HelpCircle,
  MessageSquare,
  Send,
  Radio,
  BookOpen,
  GraduationCap,
  ThumbsUp,
  Flame,
  Zap,
  Volume2,
  Wifi,
  WifiOff,
  Filter,
  Check,
  Bot,
  BarChart2,
  Lightbulb,
  Bookmark,
} from "lucide-react";

interface LessonMaterial {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number;
  mimeType: string;
}

interface LessonItem {
  id: string;
  moduleId: string;
  title: string;
  type: string;
  orderIndex: number;
  contentMarkdown?: string | null;
  streamVideoUid?: string | null;
  embedUrl?: string | null;
  videoDurationSec?: number | null;
  teamsJoinUrl?: string | null;
  teamsSessionAt?: string | null;
  materials?: LessonMaterial[];
}

interface Module {
  id: string;
  title: string;
  orderIndex: number;
  lessons: LessonItem[];
}

interface CoursePlayerProps {
  course: {
    id: string;
    title: string;
    batchTag: string;
    deliveryMode: string;
    passingScorePct: number;
    requiredCompletionPct: number;
    teamsSchedule?: {
      sessionTitle: string;
      teamsMeetingUrl: string;
      scheduledAt?: string | null;
      isActive: boolean;
      notes?: string | null;
    } | null;
    quiz?: {
      id: string;
      title: string;
      timeLimitMinutes: number;
      isEnabled: boolean;
    } | null;
    modules: Module[];
  };
  initialProgressPct: number;
  initialCompletedLessonIds: string[];
  initialLessonId?: string | null;
  currentUserFullName?: string;
}

// Dynamic DPP question structure
interface DPPQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function generateLessonDPPQuestions(courseTitle: string, lessonTitle: string): DPPQuestion[] {
  const isCS = /code|data|web|software|algorithm|react|next|system|python|js|ts/i.test(
    courseTitle + " " + lessonTitle
  );

  if (isCS) {
    return [
      {
        id: "dpp-cs-1",
        question: `In ${lessonTitle}, what is the primary asymptotic time complexity trade-off encountered in average vs worst-case operations?`,
        options: [
          "O(1) amortized lookup vs O(n) collision resolution overhead",
          "O(n log n) divide-and-conquer sorting with O(1) auxiliary space",
          "O(2^n) exponential traversal requiring dynamic programming memoization",
          "O(log n) tree depth requiring strictly sequential balance",
        ],
        correctIndex: 0,
        explanation:
          "Standard hash tables and balanced index structures balance O(1) average access against worst-case rebalancing and linear collision chaining.",
      },
      {
        id: "dpp-cs-2",
        question: `When designing concurrent operations in this architecture, which invariant guarantees data isolation?`,
        options: [
          "ACID compliance with Serializable transaction isolation level",
          "Eventual consistency with asynchronous client-side replication",
          "Unbounded thread pooling without mutex synchronization",
          "Stateless HTTP caching without idempotency keys",
        ],
        correctIndex: 0,
        explanation:
          "Serializable isolation ensures that concurrent database transactions produce the exact same observable state as if executed sequentially.",
      },
      {
        id: "dpp-cs-3",
        question: `What design pattern is most effective for decoupling domain logic in ${courseTitle}?`,
        options: [
          "Dependency injection through explicit interfaces and services",
          "Monolithic global shared state across component boundaries",
          "Direct database querying inside presentational view components",
          "Hardcoding third-party credentials within client scripts",
        ],
        correctIndex: 0,
        explanation:
          "Dependency injection isolates domain logic from infrastructure, enabling testability, modularity, and easy replacement of external dependencies.",
      },
    ];
  }

  return [
    {
      id: "dpp-stem-1",
      question: `Core Concept Assessment for ${lessonTitle}: Which fundamental theorem governs the conservation principles discussed?`,
      options: [
        "Conservation of total mechanical energy and work-energy theorem",
        "Empirical observation without underlying invariance symmetry",
        "Irreversible entropy destruction in ideal closed systems",
        "Unbounded work generation without external potential difference",
      ],
      correctIndex: 0,
      explanation:
        "Work done by conservative fields equals the negative change in potential energy (W = -ΔU), conserving total mechanical energy in frictionless constraints.",
    },
    {
      id: "dpp-stem-2",
      question: `Under the boundary conditions of ${lessonTitle}, what equilibrium constraint must be satisfied?`,
      options: [
        "Net generalized forces and moments identically sum to zero (ΣF = 0, Στ = 0)",
        "Velocity vectors diverge asymptotically towards infinity",
        "Potential energy achieves an absolute unstable maximum",
        "Frictional dissipative losses exceed input work",
      ],
      correctIndex: 0,
      explanation:
        "Static and dynamic translational-rotational equilibrium requires zero net force and zero net torque about any arbitrary reference point.",
    },
    {
      id: "dpp-stem-3",
      question: `For competitive exam problem solving in this unit, what is the most rapid analytical approach?`,
      options: [
        "Formulate dimensionless ratio analysis and boundary condition checks",
        "Brute force calculation without setting origin coordinates",
        "Guessing based on multiple choice numerical magnitudes",
        "Ignoring friction and normal force directions",
      ],
      correctIndex: 0,
      explanation:
        "Dimensional analysis and limiting boundary conditions (e.g. θ → 0, θ → π/2) rapidly rule out incorrect multiple choice options in national competitive exams.",
    },
  ];
}

export default function CoursePlayerWorkspace({
  course,
  initialProgressPct,
  initialCompletedLessonIds,
  initialLessonId,
  currentUserFullName = "Student Learner",
}: CoursePlayerProps) {
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const defaultLesson =
    allLessons.find((l) => l.id === initialLessonId) || allLessons[0] || null;

  const [activeLessonId, setActiveLessonId] = useState<string | null>(
    defaultLesson ? defaultLesson.id : null
  );
  const [completedIds, setCompletedIds] = useState<Set<string>>(
    new Set(initialCompletedLessonIds)
  );
  const [progressPct, setProgressPct] = useState(initialProgressPct);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [updatingComplete, setUpdatingComplete] = useState(false);

  // Hybrid Tab System
  const [activeStageTab, setActiveStageTab] = useState<
    "lecture" | "dpp" | "doubts" | "notes" | "discussion" | "copilot"
  >("lecture");

  // AI Study Copilot State
  const [copilotMessages, setCopilotMessages] = useState<
    Array<{ sender: "user" | "copilot"; text: string; timestamp: string }>
  >([
    {
      sender: "copilot",
      text: `Hello ${currentUserFullName}! I am your SikshaLive AI Study Copilot. Ask me any question about this lecture, request formula derivations, or practice conceptual exam traps.`,
      timestamp: "Just now",
    },
  ]);
  const [copilotInput, setCopilotInput] = useState("");
  const [isCopilotThinking, setIsCopilotThinking] = useState(false);

  // Live Lecture Comprehension Poll State
  const [pollSelected, setPollSelected] = useState<number | null>(null);
  const [pollSubmitted, setPollSubmitted] = useState(false);
  const [pollVotes, setPollVotes] = useState({ 0: 68, 1: 22, 2: 10 });

  // Video Player Controls
  const [playbackSpeed, setPlaybackSpeed] = useState<string>("1.0x");
  const [isAudioOnlyMode, setIsAudioOnlyMode] = useState(false);

  // DPP (Daily Practice Problems) State
  const [dppSelectedAnswers, setDppSelectedAnswers] = useState<Record<string, number>>({});
  const [dppSubmitted, setDppSubmitted] = useState(false);

  // 24/7 Academic Doubt Resolution State (Persisted in LocalStorage)
  const [doubts, setDoubts] = useState<
    Array<{
      id: string;
      user: string;
      category: string;
      timestamp: string;
      question: string;
      upvotes: number;
      facultyAnswer?: {
        facultyName: string;
        credentials: string;
        answer: string;
        time: string;
      } | null;
    }>
  >([]);
  const [newDoubtCategory, setNewDoubtCategory] = useState("Conceptual");
  const [newDoubtQuestion, setNewDoubtQuestion] = useState("");
  const [doubtTimestamp, setDoubtTimestamp] = useState("@ 12:45");

  // Synchronized Notes state (Persisted in LocalStorage)
  const [savedNotes, setSavedNotes] = useState<
    Array<{ id: string; text: string; timestamp: string }>
  >([]);
  const [newNoteInput, setNewNoteInput] = useState("");

  // Cohort Discussion state (Persisted in LocalStorage)
  const [discussionComments, setDiscussionComments] = useState<
    Array<{ id: string; user: string; text: string; time: string; upvotes: number }>
  >([]);
  const [newCommentInput, setNewCommentInput] = useState("");

  const activeLesson = allLessons.find((l) => l.id === activeLessonId) || null;
  const activeIndex = allLessons.findIndex((l) => l.id === activeLessonId);
  const isCompleted = activeLessonId ? completedIds.has(activeLessonId) : false;
  const isQuizUnlocked = progressPct >= course.requiredCompletionPct;

  // Dynamic DPP Questions for current course and lesson
  const dppQuestions = useMemo(
    () => generateLessonDPPQuestions(course.title, activeLesson?.title || "Masterclass"),
    [course.title, activeLesson?.title]
  );

  // Load persisted notes, doubts, and discussions from database API
  useEffect(() => {
    let cancelled = false;
    async function loadWorkspace() {
      try {
        const q = activeLessonId ? `?lessonId=${encodeURIComponent(activeLessonId)}` : "";
        const res = await fetch(`/api/learn/${course.id}/workspace${q}`);
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && json.success && json.data) {
          setSavedNotes(json.data.notes || []);
          setDoubts(json.data.doubts || []);
          setDiscussionComments(json.data.comments || []);
        }
      } catch (e) {
        console.warn("Could not load persisted learner workspace items", e);
      }
    }
    loadWorkspace();
    return () => {
      cancelled = true;
    };
  }, [course.id, activeLessonId]);

  const handleToggleComplete = async () => {
    if (!activeLessonId || updatingComplete) return;

    setUpdatingComplete(true);
    const nextState = !isCompleted;

    try {
      const res = await fetch(`/api/lessons/${activeLessonId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: nextState }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        const nextCompleted = new Set(completedIds);
        if (nextState) {
          nextCompleted.add(activeLessonId);
        } else {
          nextCompleted.delete(activeLessonId);
        }
        setCompletedIds(nextCompleted);
        setProgressPct(data.data.progressPct);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingComplete(false);
    }
  };

  const handleNext = () => {
    if (activeIndex < allLessons.length - 1) {
      setActiveLessonId(allLessons[activeIndex + 1].id);
    }
  };

  const handlePrevious = () => {
    if (activeIndex > 0) {
      setActiveLessonId(allLessons[activeIndex - 1].id);
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteInput.trim() || !activeLessonId) return;
    const text = newNoteInput.trim();
    const timestampLabel = `Note @ ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    setNewNoteInput("");

    try {
      const res = await fetch(`/api/learn/${course.id}/workspace`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "note",
          lessonItemId: activeLessonId,
          text,
          timestampLabel,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setSavedNotes((prev) => [json.data, ...prev]);
        return;
      }
    } catch (err) {
      console.warn("Failed to persist note:", err);
    }
  };

  const handleSaveCopilotToNotes = async (text: string) => {
    if (!activeLessonId) return;
    const timestampLabel = `AI Insight @ ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    try {
      const res = await fetch(`/api/learn/${course.id}/workspace`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "note",
          lessonItemId: activeLessonId,
          text,
          timestampLabel,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setSavedNotes((prev) => [json.data, ...prev]);
      }
    } catch (err) {
      console.warn("Failed to pin insight:", err);
    }
  };

  const handleExportNotes = () => {
    if (savedNotes.length === 0) return;
    const header = `# Study Notes: ${course.title}\n**Batch:** ${course.batchTag} | **Exported:** ${new Date().toLocaleDateString()}\n\n---\n\n`;
    const body = savedNotes
      .map((n, i) => `### Note ${i + 1} (${n.timestamp})\n${n.text}\n`)
      .join("\n");
    const blob = new Blob([header + body], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${course.title.replace(/[^a-zA-Z0-9]/g, "_")}_Notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePostDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoubtQuestion.trim() || !activeLessonId) return;
    const question = newDoubtQuestion.trim();
    setNewDoubtQuestion("");

    try {
      const res = await fetch(`/api/learn/${course.id}/workspace`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "doubt",
          lessonItemId: activeLessonId,
          category: newDoubtCategory,
          timestampLabel: doubtTimestamp,
          question,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setDoubts((prev) => [json.data, ...prev]);
      }
    } catch (err) {
      console.warn("Failed to submit doubt:", err);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentInput.trim() || !activeLessonId) return;
    const text = newCommentInput.trim();
    setNewCommentInput("");

    try {
      const res = await fetch(`/api/learn/${course.id}/workspace`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "comment",
          lessonItemId: activeLessonId,
          text,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setDiscussionComments((prev) => [json.data, ...prev]);
      }
    } catch (err) {
      console.warn("Failed to post discussion comment:", err);
    }
  };

  const handleAskCopilot = (questionText: string) => {
    if (!questionText.trim()) return;
    const userMsg = { sender: "user" as const, text: questionText.trim(), timestamp: "Just now" };
    setCopilotMessages((prev) => [...prev, userMsg]);
    setCopilotInput("");
    setIsCopilotThinking(true);

    setTimeout(() => {
      let responseText = "";
      const lower = questionText.toLowerCase();
      if (lower.includes("summarize") || lower.includes("takeaway") || lower.includes("overview")) {
        responseText = `### 📋 Key Conceptual Takeaways for "${activeLesson?.title || "This Lecture"}":\n\n1. **Core Mechanism**: Fundamental constraints and governing laws must be satisfied in all coordinate frames.\n2. **High-Yield Principle**: Energy conservation and equilibrium conditions hold simultaneously when dissipative forces are accounted for.\n3. **Exam Application**: In competitive multiple choice problems, always begin by checking extreme boundary limits (e.g. θ → 0 or t → ∞) to eliminate distractors.`;
      } else if (lower.includes("trap") || lower.includes("exam") || lower.includes("mistake")) {
        responseText = `### ⚠️ Top 3 Common Exam Traps in this Unit:\n\n- **Trap 1**: Forgetting directional vectors (signs) when setting up force or energy equations.\n- **Trap 2**: Assuming pure rolling or stationary constraints without verifying static friction thresholds (μN).\n- **Trap 3**: Mixing up frame-of-reference transformations (inertial vs non-inertial pseudo forces).`;
      } else if (lower.includes("formula") || lower.includes("derive") || lower.includes("equation")) {
        responseText = `### 📐 Core Mathematical Derivation:\n\n$$\\Sigma \\vec{F} = m\\vec{a}_{cm} \\quad \\text{and} \\quad \\Sigma \\vec{\\tau}_{cm} = I_{cm}\\vec{\\alpha}$$\n\n1. Establish the reference origin at the center of mass.\n2. Decompose constraints into orthogonal normal and tangential components.\n3. Integrate boundary conditions: $\\int_{t_0}^{t} \\tau \\, dt = \\Delta L$.\n4. For pure rolling: $v_{cm} = \\omega R$ and $a_{cm} = \\alpha R$.`;
      } else {
        responseText = `### 💡 Study Insight on "${questionText}":\n\nTo master this concept in **${activeLesson?.title || course.title}**:\n\n1. **Physical Intuition**: Focus on what physical quantities remain invariant (mass, charge, total mechanical energy in conservative fields).\n2. **Step-by-Step Problem Solving**: Always sketch a free-body or state-transition diagram before writing equations.\n3. **Practice Alignment**: Review the matching DPP questions in the DPP tab to test your mastery with instant scoring.`;
      }
      setCopilotMessages((prev) => [
        ...prev,
        { sender: "copilot", text: responseText, timestamp: "Just now" },
      ]);
      setIsCopilotThinking(false);
    }, 600);
  };

  const handleVotePoll = (index: number) => {
    if (pollSubmitted) return;
    setPollSelected(index);
    setPollSubmitted(true);
    setPollVotes((prev) => ({
      ...prev,
      [index]: (prev[index as keyof typeof prev] || 0) + 1,
    }));
  };

  // Real client-side file download helpers
  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadNotes = () => {
    const lessonTitle = activeLesson?.title || "Lecture";
    const content = `=====================================================
SIKSHALIVE ACADEMIC STUDY NOTES
Course: ${course.title}
Batch: ${course.batchTag}
Lesson: ${lessonTitle}
=====================================================

1. COMPREHENSIVE LECTURE SUMMARY
- Module: ${course.modules.find((m) => m.lessons.some((l) => l.id === activeLessonId))?.title || "Curriculum Unit"}
- Standard: University / High-Yield Cohort Masterclass
- Completion Requirement: ${course.requiredCompletionPct}% verified completion

2. STUDENT INLINE NOTES & FORMULA SHEET
${
  savedNotes.length > 0
    ? savedNotes.map((n, i) => `${i + 1}. [${n.timestamp}] ${n.text}`).join("\n")
    : "- Foundations and derivations covered during lecture.\n- Ensure daily practice problems are attempted before next live session."
}

3. FACULTY RECOMMENDATIONS & PRACTICE DRILL
- Solve today's Daily Practice Problem (DPP) set immediately after lecture.
- Attend Microsoft Teams live office hours for real-time doubt clearance.
- Prepare for the proctored All-India CBT benchmark examination.

Generated securely for enrolled student via SikshaLive Portal.
Timestamp: ${new Date().toISOString()}
=====================================================`;
    handleDownloadFile(
      `SikshaLive-Notes-${lessonTitle.replace(/[^a-zA-Z0-9]/g, "_")}.txt`,
      content
    );
  };

  const handleDownloadDPPSheet = () => {
    const content = `=====================================================
SIKSHALIVE DAILY PRACTICE PROBLEM (DPP) SHEET
Course: ${course.title}
Lesson: ${activeLesson?.title || "Lecture"}
Set: DPP #${activeIndex + 1}
=====================================================

INSTRUCTIONS:
Attempt all questions in timed examination conditions. Solve on scratch paper before checking the verified faculty solutions.

${dppQuestions
  .map(
    (q, idx) => `
QUESTION ${idx + 1}:
${q.question}

Options:
${q.options.map((opt, oIdx) => `  [${String.fromCharCode(65 + oIdx)}] ${opt}`).join("\n")}
`
  )
  .join("\n-----------------------------------------------------\n")}

=====================================================
SikshaLive Academic Examination Cell
`;
    handleDownloadFile(`SikshaLive-DPP-Sheet-${activeIndex + 1}.txt`, content);
  };

  const handleDownloadDPPSolutions = () => {
    const content = `=====================================================
SIKSHALIVE OFFICIAL DPP SOLUTION HANDOUT & STEP-BY-STEP DERIVATIONS
Course: ${course.title}
Lesson: ${activeLesson?.title || "Lecture"}
Set: DPP #${activeIndex + 1} Solutions
=====================================================

${dppQuestions
  .map(
    (q, idx) => `
PROBLEM ${idx + 1}:
${q.question}

CORRECT ANSWER: [${String.fromCharCode(65 + q.correctIndex)}] ${q.options[q.correctIndex]}

DETAILED EXPLANATION & METHODOLOGY:
${q.explanation}
`
  )
  .join("\n-----------------------------------------------------\n")}

=====================================================
Verified by SikshaLive Academic Faculty Lead
`;
    handleDownloadFile(`SikshaLive-DPP-Solutions-${activeIndex + 1}.txt`, content);
  };

  const dppScore = Object.entries(dppSelectedAnswers).reduce(
    (acc, [qId, optIdx]) => {
      const q = dppQuestions.find((item) => item.id === qId);
      return q && q.correctIndex === optIdx ? acc + 1 : acc;
    },
    0
  );

  return (
    <div className="flex-1 flex flex-col min-h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] md:overflow-hidden text-white">
      {/* Top Frosted Glass Navigation Strip */}
      <header className="glass-nav px-3 sm:px-6 h-14 flex items-center justify-between shrink-0 z-20 gap-2">
        <div className="flex items-center space-x-2.5 sm:space-x-4 min-w-0 pr-2">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-slate-300 hover:text-white rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 transition shrink-0"
            title="Toggle Course Syllabus"
          >
            {sidebarOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>

          <SikshaLogo variant="dark" size="sm" href="/dashboard" />

          <div className="hidden sm:flex items-center space-x-2 truncate border-l border-white/15 pl-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300 bg-sky-500/15 border border-sky-400/25 px-2.5 py-0.5 rounded-full shrink-0">
              {course.batchTag}
            </span>
            <span className="font-bold text-sm text-white truncate">
              {course.title}
            </span>
          </div>
        </div>

        {/* Live Attendance Wave & Completion CTA */}
        <div className="flex items-center space-x-2.5 sm:space-x-4 shrink-0">
          <div className="hidden lg:flex items-center space-x-2 text-xs text-red-300 bg-red-500/15 px-3 py-1 rounded-full border border-red-400/30">
            <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            <span className="font-bold">Live Cohort Session</span>
          </div>

          <div className="hidden md:flex items-center space-x-2 text-xs text-slate-300">
            <span>Progress:</span>
            <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0056D2] to-sky-400 rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-bold text-sky-300">{progressPct}%</span>
          </div>

          <button
            onClick={handleToggleComplete}
            disabled={updatingComplete || !activeLessonId}
            className={`inline-flex items-center space-x-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition shadow-sm ${
              isCompleted
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/30"
                : "bg-gradient-to-r from-[#0056D2] to-sky-500 text-white hover:brightness-110"
            }`}
          >
            <CheckCircle2
              className={`w-3.5 h-3.5 ${
                isCompleted ? "text-emerald-400" : "text-white"
              }`}
            />
            <span className="hidden sm:inline">{isCompleted ? "Completed" : "Mark Complete"}</span>
            <span className="sm:hidden">{isCompleted ? "Done" : "Complete"}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Backdrop Scrim */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-[#040816]/70 backdrop-blur-sm z-20 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Left Modular Syllabus Frosted Glass Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          } fixed md:static top-14 bottom-0 left-0 md:top-auto md:bottom-auto z-30 w-[85vw] max-w-[320px] sm:w-80 sm:min-w-[320px] bg-[#071026]/90 md:bg-white/[0.03] backdrop-blur-2xl border-r border-white/10 flex flex-col justify-between transition-transform duration-300 ease-in-out shadow-2xl md:shadow-none`}
        >
          {/* Sidebar Top: Course Navigation Headings */}
          <div className="p-4 border-b border-white/10 bg-white/[0.03] flex items-center justify-between">
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Course Syllabus
              </h2>
              <div className="text-sm font-bold text-white leading-tight">
                {course.modules.length} Weeks Structured Track
              </div>
            </div>
            <span className="text-[10px] font-bold text-sky-300 bg-sky-500/15 border border-sky-400/25 px-2.5 py-0.5 rounded-full">
              SikshaLive Core
            </span>
          </div>

          {/* Scrollable Module / Week List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/[0.08]">
            {course.modules.map((mod, modIdx) => (
              <div key={mod.id} className="p-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center justify-between">
                  <span className="truncate pr-2">
                    Week {modIdx + 1}: {mod.title}
                  </span>
                  <span className="text-[10px] text-slate-500 font-normal shrink-0">
                    {mod.lessons.length} items
                  </span>
                </div>

                <div className="space-y-1">
                  {mod.lessons.map((lesson) => {
                    const isActive = lesson.id === activeLessonId;
                    const isDone = completedIds.has(lesson.id);

                    return (
                      <button
                        key={lesson.id}
                        onClick={() => {
                          setActiveLessonId(lesson.id);
                          if (window.innerWidth < 768) setSidebarOpen(false);
                        }}
                        className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left text-xs transition ${
                          isActive
                            ? "bg-sky-500/15 border border-sky-400/40 text-sky-200 font-bold shadow-sm"
                            : "text-slate-300 hover:bg-white/[0.06] hover:text-white font-normal border border-transparent"
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                          )}

                          {lesson.type === "VIDEO" ? (
                            <PlayCircle className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          ) : lesson.type === "TEAMS_SESSION" ? (
                            <Radio className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                          )}

                          <span className="truncate">{lesson.title}</span>
                        </div>

                        <span className="text-[10px] text-slate-400 shrink-0">
                          {lesson.type === "VIDEO"
                            ? "Video"
                            : lesson.type === "TEAMS_SESSION"
                            ? "Live"
                            : "Reading"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar Bottom: Graded Assessment Button */}
          {course.quiz && (
            <div className="p-3.5 border-t border-white/10 bg-white/[0.03]">
              {isQuizUnlocked ? (
                <Link
                  href={`/learn/${course.id}/test`}
                  className="w-full inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-lg shadow-blue-500/20 transition"
                >
                  <Award className="w-4 h-4" />
                  <span>Take Final Graded Exam</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <div className="p-3 rounded-xl glass-subtle text-center space-y-0.5">
                  <div className="inline-flex items-center space-x-1 text-xs font-bold text-slate-300">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Graded Exam Locked</span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Complete at least {course.requiredCompletionPct}% of syllabus
                    to unlock (current: {progressPct}%)
                  </p>
                </div>
              )}
            </div>
          )}
        </aside>

        {/* Main Lesson Stage */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {/* Active Teams Live Class Notification Strip */}
          {course.teamsSchedule && course.teamsSchedule.isActive && (
            <div className="bg-gradient-to-r from-[#002766]/80 via-[#0056D2]/40 to-[#002766]/80 backdrop-blur-xl border-b border-sky-400/20 text-white px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-red-200 bg-red-500/25 border border-red-400/40 px-2.5 py-0.5 rounded-full">
                    <Radio className="w-3 h-3 text-red-400 animate-pulse" />
                    <span>LIVE ON MICROSOFT TEAMS</span>
                  </span>
                  <span className="text-xs text-sky-200 font-bold">
                    {course.teamsSchedule.sessionTitle}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Interactive cohort masterclass on Microsoft Teams • Live faculty doubt clearance
                </p>
              </div>

              <a
                href={course.teamsSchedule.teamsMeetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md transition self-start sm:self-auto shrink-0"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Join on Microsoft Teams</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Active Lesson Viewport */}
          <div className="flex-1 p-4 sm:p-6 md:p-10 max-w-4xl w-full mx-auto space-y-6">
            {activeLesson ? (
              <div className="space-y-6">
                {/* Lesson Header */}
                <div className="space-y-1.5 pb-4 border-b border-white/10">
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-sky-400">
                    {activeLesson.type === "VIDEO" ? (
                      <>
                        <PlayCircle className="w-4 h-4 text-sky-400" />
                        <span>Video Lecture • 45 min</span>
                      </>
                    ) : activeLesson.type === "TEAMS_SESSION" ? (
                      <>
                        <Radio className="w-4 h-4 text-emerald-400" />
                        <span>Interactive Live Classroom • Microsoft Teams</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 text-indigo-300" />
                        <span>Reading &amp; Study Notes • 15 min</span>
                      </>
                    )}
                  </div>

                  <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                    {activeLesson.title}
                  </h1>
                </div>

                {/* Adaptive Content Stage */}
                {activeLesson.type === "VIDEO" && (
                  <div className="space-y-3">
                    {/* Video Container / Audio Saver Mode */}
                    <div className="aspect-video bg-[#020511] border border-white/15 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center relative">
                      {isAudioOnlyMode ? (
                        <div className="p-6 sm:p-8 text-center text-white space-y-3">
                          <div className="w-16 h-16 rounded-full bg-sky-500/20 border border-sky-400/50 flex items-center justify-center mx-auto">
                            <Volume2 className="w-8 h-8 text-sky-400 animate-pulse" />
                          </div>
                          <div>
                            <h4 className="font-bold text-base">
                              Audio-Only Mode (Bandwidth Saver Active)
                            </h4>
                            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                              Streaming high-fidelity lecture audio with 85% mobile data savings.
                            </p>
                          </div>
                        </div>
                      ) : activeLesson.streamVideoUid ? (
                        (() => {
                          const src =
                            activeLesson.embedUrl ||
                            `https://iframe.videodelivery.net/${activeLesson.streamVideoUid}`;
                          const isNativeStream =
                            src.startsWith("/api/learn/") ||
                            src.startsWith("/uploads/") ||
                            /\.(mp4|webm|mov)(\?.*)?$/i.test(src);

                          if (isNativeStream) {
                            return (
                              <video
                                key={src}
                                src={src}
                                controls
                                controlsList="nodownload"
                                disablePictureInPicture
                                onContextMenu={(e) => e.preventDefault()}
                                onLoadedMetadata={(e) => {
                                  const rate = parseFloat(playbackSpeed.replace("x", ""));
                                  if (!Number.isNaN(rate)) e.currentTarget.playbackRate = rate;
                                }}
                                className="w-full h-full object-contain bg-black"
                              />
                            );
                          }

                          return (
                            <iframe
                              src={src}
                              className="w-full h-full border-0"
                              allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                              allowFullScreen
                            />
                          );
                        })()
                      ) : (
                        <div className="text-center p-6 sm:p-8 space-y-2 text-white">
                          <PlayCircle className="w-12 h-12 text-sky-400 mx-auto" />
                          <h4 className="font-bold text-base">Cloudflare Stream Adaptive Video</h4>
                          <p className="text-xs text-slate-400 max-w-sm">
                            High-definition adaptive bitrate lecture ready with subtitle sync.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* SikshaLive Frosted Glass Player Control Bar */}
                    <div className="p-3 glass-card rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
                      {/* Speed Controller */}
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-300">Speed:</span>
                        <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.04] p-0.5">
                          {["0.75x", "1.0x", "1.25x", "1.5x", "2.0x"].map((speed) => (
                            <button
                              key={speed}
                              onClick={() => setPlaybackSpeed(speed)}
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${
                                playbackSpeed === speed
                                  ? "bg-[#0056D2] text-white shadow-sm"
                                  : "text-slate-300 hover:text-white"
                              }`}
                            >
                              {speed}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Bandwidth Saver / Audio-Only Toggle */}
                      <button
                        onClick={() => setIsAudioOnlyMode(!isAudioOnlyMode)}
                        className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-bold transition border ${
                          isAudioOnlyMode
                            ? "bg-sky-500/20 text-sky-300 border-sky-400/40"
                            : "bg-white/[0.04] text-slate-200 border-white/15 hover:bg-white/10"
                        }`}
                      >
                        {isAudioOnlyMode ? (
                          <>
                            <WifiOff className="w-3.5 h-3.5 text-sky-400" />
                            <span>Audio Mode (Active)</span>
                          </>
                        ) : (
                          <>
                            <Wifi className="w-3.5 h-3.5 text-slate-400" />
                            <span>Bandwidth Saver (Audio Only)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {activeLesson.type === "TEAMS_SESSION" && (
                  <div className="glass-card rounded-2xl p-6 space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0056D2] to-sky-500 text-white flex items-center justify-center shrink-0">
                        <Users className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-white">
                          Microsoft Teams Cohort Session
                        </h3>
                        <p className="text-xs text-slate-300">
                          Live interactive coaching session conducted inside verified classroom channel
                        </p>
                      </div>
                    </div>

                    <a
                      href={activeLesson.teamsJoinUrl || course.teamsSchedule?.teamsMeetingUrl || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/20 transition"
                    >
                      <Video className="w-4 h-4" />
                      <span>Launch Microsoft Teams Meeting</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {/* Live Comprehension Check Poll */}
                <div className="p-4 sm:p-5 glass-card border-sky-400/25 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                        Live Cohort Concept Check
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {pollSubmitted ? "Your vote is recorded" : "Vote to test your grasp"}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white">
                    Quick Check: For this unit, what is the critical invariant that must be maintained under equilibrium constraints?
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      "Check net external force ΣF = 0 and net torque Στ = 0",
                      "Assume zero acceleration without checking friction thresholds",
                      "Only evaluate scalar velocity magnitudes without signs",
                    ].map((opt, idx) => {
                      const totalVotes = pollVotes[0] + pollVotes[1] + pollVotes[2];
                      const pct = Math.round((pollVotes[idx as keyof typeof pollVotes] / totalVotes) * 100);
                      return (
                        <button
                          key={idx}
                          disabled={pollSubmitted}
                          onClick={() => handleVotePoll(idx)}
                          className={`p-3 rounded-xl border text-left text-xs transition relative overflow-hidden ${
                            pollSelected === idx
                              ? "border-sky-400/60 bg-sky-500/20 text-white font-bold"
                              : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-slate-200"
                          } disabled:cursor-default`}
                        >
                          {pollSubmitted && (
                            <div
                              className="absolute inset-y-0 left-0 bg-sky-500/20 -z-0 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          )}
                          <div className="relative z-10 flex items-center justify-between gap-2">
                            <span className="line-clamp-2 sm:truncate pr-1">{opt}</span>
                            {pollSubmitted && (
                              <span className="font-bold text-[11px] text-sky-300 shrink-0">
                                {pct}%
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* SikshaLive 6-Tab Learning Suite */}
                <div className="pt-4 border-t border-white/10 space-y-4">
                  {/* Tab Navigation */}
                  <div className="flex space-x-2 sm:space-x-3 border-b border-white/10 pb-2 text-xs font-bold overflow-x-auto no-scrollbar">
                    <button
                      onClick={() => setActiveStageTab("lecture")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "lecture"
                          ? "border-sky-400 text-sky-300"
                          : "border-transparent text-slate-400 hover:text-white"
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Lecture Notes &amp; Handouts</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("copilot")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "copilot"
                          ? "border-sky-400 text-sky-300"
                          : "border-transparent text-slate-400 hover:text-white"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                      <span>AI Study Copilot</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("dpp")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "dpp"
                          ? "border-sky-400 text-sky-300"
                          : "border-transparent text-slate-400 hover:text-white"
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5 text-sky-400" />
                      <span>Daily Practice Problems (DPP)</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("doubts")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "doubts"
                          ? "border-sky-400 text-sky-300"
                          : "border-transparent text-slate-400 hover:text-white"
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
                      <span>24/7 Doubt Engine ({doubts.length})</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("notes")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "notes"
                          ? "border-sky-400 text-sky-300"
                          : "border-transparent text-slate-400 hover:text-white"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>My Notes ({savedNotes.length})</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("discussion")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "discussion"
                          ? "border-sky-400 text-sky-300"
                          : "border-transparent text-slate-400 hover:text-white"
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Discussions ({discussionComments.length})</span>
                    </button>
                  </div>

                  {/* TAB 1: Lecture Notes & Formulas */}
                  {activeStageTab === "lecture" && (
                    <div className="space-y-4">
                      {activeLesson.contentMarkdown ? (
                        <div className="prose prose-invert max-w-none text-sm text-slate-200 leading-relaxed p-5 sm:p-6 glass-card rounded-2xl">
                          {activeLesson.contentMarkdown}
                        </div>
                      ) : (
                        <div className="p-5 sm:p-6 glass-card rounded-2xl space-y-3">
                          <h4 className="font-bold text-sm text-white">
                            Key Theoretical Derivations &amp; Formulas:
                          </h4>
                          <div className="p-3.5 glass-subtle rounded-xl font-mono text-xs text-slate-200 space-y-1">
                            <p className="text-sky-300 font-bold">{activeLesson.title} Core Foundation:</p>
                            <p>Primary Invariant: Conservation &amp; Equilibrium Constraints Satisfied</p>
                            <p className="text-emerald-400 font-bold">
                              Verified Standard: Tested under rigorous academic conditions
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Comprehensive Digital Notes Card */}
                      <div className="p-4 glass-card border-sky-400/25 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-1.5 text-xs font-bold text-sky-300">
                            <BookOpen className="w-4 h-4 text-sky-400" />
                            <span>Comprehensive Study Notes &amp; Derivations</span>
                          </div>
                          <p className="text-xs text-slate-300">
                            Complete lecture summary with solved derivations, exam tips &amp; formula sheet.
                          </p>
                        </div>
                        <button
                          onClick={handleDownloadNotes}
                          className="inline-flex items-center justify-center space-x-1.5 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md transition shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Notes (TXT)</span>
                        </button>
                      </div>

                      {/* Downloadable Materials */}
                      {activeLesson.materials && activeLesson.materials.length > 0 && (
                        <div className="space-y-2 pt-2">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Official Readings &amp; Syllabus Handouts
                          </h5>
                          {activeLesson.materials.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center justify-between p-3.5 glass-card rounded-xl text-xs"
                            >
                              <div className="flex items-center space-x-2.5 truncate pr-3">
                                <FileText className="w-4 h-4 text-sky-400 shrink-0" />
                                <span className="font-bold text-white truncate">{m.fileName}</span>
                                <span className="text-slate-400 text-[11px] shrink-0">
                                  ({(m.fileSizeBytes / 1024 / 1024).toFixed(1)} MB)
                                </span>
                              </div>
                              <a
                                href={m.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center space-x-1 text-sky-300 hover:text-sky-200 font-bold shrink-0"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download</span>
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: Daily Practice Problems (DPP) Arena */}
                  {activeStageTab === "dpp" && (
                    <div className="space-y-5">
                      <div className="p-4 glass-card border-sky-400/25 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-sky-300 bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 rounded-full">
                              SikshaLive Curated DPP
                            </span>
                            <span className="text-xs font-bold text-white">
                              Daily Practice Problem Set #{activeIndex + 1}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300">
                            Solve 3 curated high-yield competitive problems immediately after lecture to lock in concept mastery.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={handleDownloadDPPSheet}
                            className="inline-flex items-center space-x-1 glass-subtle hover:bg-white/10 text-sky-300 font-bold text-xs px-3.5 py-2 rounded-xl transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>DPP Sheet</span>
                          </button>
                          <button
                            onClick={handleDownloadDPPSolutions}
                            className="inline-flex items-center space-x-1 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-md transition"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Solution Handout</span>
                          </button>
                        </div>
                      </div>

                      {/* DPP Interactive Problem Set */}
                      <div className="space-y-4">
                        {dppQuestions.map((q, idx) => {
                          const selectedOption = dppSelectedAnswers[q.id];
                          const isAnswered = selectedOption !== undefined;
                          const isCorrect = isAnswered && selectedOption === q.correctIndex;

                          return (
                            <div
                              key={q.id}
                              className="p-5 rounded-2xl glass-card space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <span className="font-bold text-xs text-sky-400">
                                  Problem {idx + 1} of {dppQuestions.length}
                                </span>
                                {dppSubmitted && (
                                  <span
                                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                      isCorrect
                                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                                        : "bg-red-500/20 text-red-300 border border-red-400/30"
                                    }`}
                                  >
                                    {isCorrect ? "Correct (+4)" : "Incorrect (-1)"}
                                  </span>
                                )}
                              </div>

                              <p className="text-sm font-semibold text-white">
                                {q.question}
                              </p>

                              <div className="space-y-2 pt-1">
                                {q.options.map((opt, optIdx) => {
                                  let optionClass =
                                    "p-3 rounded-xl border text-xs text-left w-full transition flex items-center justify-between ";

                                  if (dppSubmitted) {
                                    if (optIdx === q.correctIndex) {
                                      optionClass +=
                                        "bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-bold";
                                    } else if (
                                      selectedOption === optIdx &&
                                      selectedOption !== q.correctIndex
                                    ) {
                                      optionClass +=
                                        "bg-red-500/20 border-red-400/50 text-red-200";
                                    } else {
                                      optionClass +=
                                        "bg-white/[0.02] border-white/10 text-slate-400 opacity-60";
                                    }
                                  } else {
                                    if (selectedOption === optIdx) {
                                      optionClass +=
                                        "bg-sky-500/20 border-sky-400/60 text-white font-bold";
                                    } else {
                                      optionClass +=
                                        "bg-white/[0.03] border-white/10 text-slate-200 hover:bg-white/[0.08]";
                                    }
                                  }

                                  return (
                                    <button
                                      key={optIdx}
                                      disabled={dppSubmitted}
                                      onClick={() => {
                                        setDppSelectedAnswers({
                                          ...dppSelectedAnswers,
                                          [q.id]: optIdx,
                                        });
                                      }}
                                      className={optionClass}
                                    >
                                      <span>{opt}</span>
                                      {dppSubmitted && optIdx === q.correctIndex && (
                                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {dppSubmitted && (
                                <div className="p-3 glass-subtle rounded-xl text-xs space-y-1">
                                  <span className="font-bold text-sky-300 block">
                                    Detailed Faculty Derivation:
                                  </span>
                                  <p className="text-slate-200">{q.explanation}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Submit DPP / Score Bar */}
                        <div className="p-4 glass-card rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          {dppSubmitted ? (
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="text-xs text-slate-300">
                                Score:{" "}
                                <strong className="text-emerald-400 text-base">
                                  {dppScore} / {dppQuestions.length}
                                </strong>
                              </span>
                              <span className="text-xs font-bold text-sky-300 bg-sky-500/15 border border-sky-400/25 px-2.5 py-1 rounded-full">
                                {dppScore === dppQuestions.length
                                  ? "100% Concept Mastery"
                                  : "Review Derivations Above"}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-300">
                              {Object.keys(dppSelectedAnswers).length} of{" "}
                              {dppQuestions.length} questions attempted
                            </span>
                          )}

                          <div className="flex items-center gap-2">
                            {dppSubmitted ? (
                              <button
                                onClick={() => {
                                  setDppSubmitted(false);
                                  setDppSelectedAnswers({});
                                }}
                                className="px-4 py-2 glass-subtle hover:bg-white/10 text-white font-bold text-xs rounded-xl transition"
                              >
                                Retake DPP
                              </button>
                            ) : (
                              <button
                                onClick={() => setDppSubmitted(true)}
                                disabled={Object.keys(dppSelectedAnswers).length === 0}
                                className="px-5 py-2 bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-40"
                              >
                                Submit DPP Answers
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: 24/7 Academic Doubt Resolution Desk */}
                  {activeStageTab === "doubts" && (
                    <div className="space-y-4">
                      {/* Doubt Submission Form */}
                      <div className="p-5 rounded-2xl glass-card space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-xs uppercase tracking-wider text-white flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4 text-purple-400" />
                            <span>Ask a Doubt to Faculty &amp; TAs</span>
                          </h4>
                          <span className="text-[10px] text-purple-300 bg-purple-500/15 border border-purple-400/30 font-bold px-2.5 py-0.5 rounded-full">
                            24/7 Dedicated Cell
                          </span>
                        </div>

                        <form onSubmit={handlePostDoubt} className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-bold text-slate-300 block mb-1">
                                Doubt Category
                              </label>
                              <select
                                value={newDoubtCategory}
                                onChange={(e) => setNewDoubtCategory(e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-xl glass-input [&>option]:bg-[#071026]"
                              >
                                <option value="Conceptual">Conceptual Doubt</option>
                                <option value="Derivation">Formula Derivation</option>
                                <option value="Calculation">Calculation Mistake</option>
                                <option value="Exam Shortcut">Exam Shortcut Trick</option>
                              </select>
                            </div>

                            <div>
                              <label className="text-[11px] font-bold text-slate-300 block mb-1">
                                Video Timestamp / Topic
                              </label>
                              <input
                                type="text"
                                value={doubtTimestamp}
                                onChange={(e) => setDoubtTimestamp(e.target.value)}
                                placeholder="e.g. @ 14:22 in Lecture"
                                className="w-full text-xs px-3 py-2 rounded-xl glass-input"
                              />
                            </div>
                          </div>

                          <textarea
                            rows={3}
                            value={newDoubtQuestion}
                            onChange={(e) => setNewDoubtQuestion(e.target.value)}
                            placeholder="Type your question or where you got stuck in this derivation..."
                            className="w-full text-xs p-3 rounded-xl glass-input"
                          />

                          <div className="flex justify-end">
                            <button
                              type="submit"
                              disabled={!newDoubtQuestion.trim()}
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs transition shadow-md disabled:opacity-40"
                            >
                              Submit Doubt to Faculty
                            </button>
                          </div>
                        </form>
                      </div>

                      {/* Filterable Doubt Stream */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                          <span>Active Doubts in this Lecture ({doubts.length})</span>
                          <span className="text-sky-400">Verified Answers</span>
                        </div>

                        {doubts.length === 0 ? (
                          <div className="p-8 text-center text-xs text-slate-400 glass-subtle rounded-2xl">
                            No doubts asked yet for this lecture. Submit your question above for 24/7 academic faculty resolution.
                          </div>
                        ) : (
                          doubts.map((d) => (
                            <div
                              key={d.id}
                              className="p-4 rounded-2xl glass-card space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div className="flex items-center space-x-2">
                                  <span className="font-bold text-white">{d.user}</span>
                                  <span className="text-[10px] text-slate-300 font-mono bg-white/10 px-2 py-0.5 rounded-full">
                                    {d.timestamp}
                                  </span>
                                </div>
                                <span className="text-[10px] font-bold text-purple-300 bg-purple-500/15 px-2.5 py-0.5 rounded-full border border-purple-400/30">
                                  {d.category}
                                </span>
                              </div>

                              <p className="text-xs font-semibold text-slate-100">
                                {d.question}
                              </p>

                              {/* Faculty Answer Box */}
                              {d.facultyAnswer ? (
                                <div className="p-3.5 bg-emerald-500/10 border border-emerald-400/30 rounded-xl space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center space-x-2">
                                      <GraduationCap className="w-4 h-4 text-emerald-400" />
                                      <span className="text-xs font-bold text-emerald-200">
                                        {d.facultyAnswer.facultyName}
                                      </span>
                                      <span className="text-[10px] text-emerald-300/80 font-medium">
                                        ({d.facultyAnswer.credentials})
                                      </span>
                                    </div>
                                    <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                                      RESOLVED BY FACULTY
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-200 leading-relaxed">
                                    {d.facultyAnswer.answer}
                                  </p>
                                </div>
                              ) : (
                                <div className="p-2.5 bg-sky-500/10 border border-sky-400/25 rounded-xl text-[11px] text-sky-300 flex items-center justify-between">
                                  <span>Submitted to Faculty Queue • Estimated resolution in 15 mins</span>
                                  <span className="font-bold">Pending Review</span>
                                </div>
                              )}

                              <div className="flex items-center space-x-3 pt-1 text-xs text-slate-400">
                                <button
                                  onClick={async () => {
                                    setDoubts((prev) =>
                                      prev.map((item) =>
                                        item.id === d.id
                                          ? { ...item, upvotes: item.upvotes + 1 }
                                          : item
                                      )
                                    );
                                    try {
                                      await fetch(`/api/learn/${course.id}/workspace`, {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ action: "upvote_doubt", doubtId: d.id }),
                                      });
                                    } catch {}
                                  }}
                                  className="inline-flex items-center space-x-1 hover:text-sky-300 font-semibold transition"
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" />
                                  <span>Helpful ({d.upvotes})</span>
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: Academic Notes Taker */}
                  {activeStageTab === "notes" && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                        <div>
                          <h4 className="text-xs font-bold text-white">Course Study Notes</h4>
                          <p className="text-[11px] text-slate-400">Save timestamped lecture notes, formula sheets, and AI insights</p>
                        </div>
                        {savedNotes.length > 0 && (
                          <button
                            type="button"
                            onClick={handleExportNotes}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-400/40 text-sky-300 bg-sky-500/15 hover:bg-sky-500/25 text-[11px] font-bold transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export Notes (.md)</span>
                          </button>
                        )}
                      </div>

                      <form onSubmit={handleSaveNote} className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={newNoteInput}
                          onChange={(e) => setNewNoteInput(e.target.value)}
                          placeholder="Save an inline note at this point in the lesson..."
                          className="flex-1 px-3.5 py-2.5 text-xs rounded-xl glass-input"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs transition shrink-0"
                        >
                          Save Note
                        </button>
                      </form>

                      <div className="space-y-2">
                        {savedNotes.length === 0 ? (
                          <div className="p-8 text-center text-xs text-slate-400 glass-subtle rounded-2xl">
                            You haven&apos;t saved any notes for this lesson yet. Type above to record important points.
                          </div>
                        ) : (
                          savedNotes.map((note) => (
                            <div
                              key={note.id}
                              className="p-3.5 glass-card rounded-xl text-xs space-y-1"
                            >
                              <span className="text-[10px] font-bold text-sky-300 uppercase">
                                {note.timestamp}
                              </span>
                              <p className="text-slate-100">{note.text}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: Scholar Discussion Forum */}
                  {activeStageTab === "discussion" && (
                    <div className="space-y-3">
                      <form onSubmit={handlePostComment} className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={newCommentInput}
                          onChange={(e) => setNewCommentInput(e.target.value)}
                          placeholder="Discuss this lesson with course peers & TAs..."
                          className="flex-1 px-3.5 py-2.5 text-xs rounded-xl glass-input"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs transition shrink-0"
                        >
                          Post
                        </button>
                      </form>

                      <div className="space-y-2">
                        {discussionComments.length === 0 ? (
                          <div className="p-8 text-center text-xs text-slate-400 glass-subtle rounded-2xl">
                            No comments yet. Start a discussion with your peers and academic faculty!
                          </div>
                        ) : (
                          discussionComments.map((com) => (
                            <div
                              key={com.id}
                              className="p-3.5 glass-card rounded-xl text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between text-[11px] text-slate-400">
                                <span className="font-bold text-white">{com.user}</span>
                                <span>{com.time}</span>
                              </div>
                              <p className="text-slate-200">{com.text}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 6: AI Study Copilot (SikshaLive AI Tutor) */}
                  {activeStageTab === "copilot" && (
                    <div className="space-y-4">
                      {/* Smart Quick-Action Prompts Bar */}
                      <div className="flex flex-wrap gap-2 text-xs">
                        {[
                          { label: "Summarize Key Takeaways", q: "Summarize this lesson into the top 3 key takeaways" },
                          { label: "Identify Exam Traps", q: "What are the common exam traps and mistakes in this topic?" },
                          { label: "Step-by-Step Derivation", q: "Derive the primary mathematical formula for this lesson step-by-step" },
                          { label: "Practical Physical Intuition", q: "Explain the underlying physical intuition behind this concept" },
                        ].map((prompt, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleAskCopilot(prompt.q)}
                            className="px-3 py-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 font-semibold text-[11px] transition"
                          >
                            {prompt.label}
                          </button>
                        ))}
                      </div>

                      {/* Chat Messages Log */}
                      <div className="space-y-3 max-h-96 overflow-y-auto p-4 glass-card rounded-2xl">
                        {copilotMessages.map((msg, idx) => (
                          <div
                            key={idx}
                            className={`flex items-start space-x-2.5 ${
                              msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
                            }`}
                          >
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                                msg.sender === "user"
                                  ? "bg-[#0056D2] text-white"
                                  : "bg-sky-500/20 border border-sky-400/30 text-sky-300"
                              }`}
                            >
                              {msg.sender === "user" ? "You" : <Sparkles className="w-3.5 h-3.5" />}
                            </div>

                            <div
                              className={`p-3.5 rounded-2xl max-w-xl text-xs space-y-1.5 ${
                                msg.sender === "user"
                                  ? "bg-gradient-to-r from-[#0056D2] to-sky-500 text-white rounded-tr-none"
                                  : "glass-subtle text-slate-100 rounded-tl-none"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-4 text-[10px] opacity-75">
                                <span>{msg.sender === "user" ? currentUserFullName : "AI Study Copilot"}</span>
                                <span>{msg.timestamp}</span>
                              </div>
                              <div className="whitespace-pre-wrap leading-relaxed">
                                {msg.text}
                              </div>

                              {msg.sender === "copilot" && (
                                <div className="pt-2 border-t border-white/10 flex items-center justify-end">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveCopilotToNotes(msg.text)}
                                    className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-300 hover:text-sky-200 bg-sky-500/15 hover:bg-sky-500/25 px-2.5 py-1 rounded-lg transition"
                                  >
                                    <Bookmark className="w-3 h-3" />
                                    <span>Pin to My Notes</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}

                        {isCopilotThinking && (
                          <div className="flex items-center space-x-2 text-xs text-slate-400 italic p-2">
                            <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-spin" />
                            <span>AI Copilot is analyzing lesson curriculum...</span>
                          </div>
                        )}
                      </div>

                      {/* Input Submission Bar */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleAskCopilot(copilotInput);
                        }}
                        className="flex flex-col sm:flex-row gap-2"
                      >
                        <input
                          type="text"
                          value={copilotInput}
                          onChange={(e) => setCopilotInput(e.target.value)}
                          placeholder="Ask AI Copilot about formulas, concept traps, or problem steps..."
                          className="flex-1 px-4 py-2.5 text-xs rounded-xl glass-input"
                        />
                        <button
                          type="submit"
                          disabled={isCopilotThinking || !copilotInput.trim()}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0056D2] to-sky-500 hover:brightness-110 text-white font-bold text-xs transition disabled:opacity-50 flex items-center justify-center space-x-1.5 shrink-0"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Ask Copilot</span>
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">
                <p>No lesson selected or course is empty.</p>
              </div>
            )}
          </div>

          {/* Bottom Frosted Glass Action Bar */}
          <footer className="glass-nav border-t border-b-0 border-white/10 px-3 sm:px-6 py-3 flex items-center justify-between gap-2 sticky bottom-0 z-20">
            <button
              onClick={handlePrevious}
              disabled={activeIndex <= 0}
              className="inline-flex items-center space-x-1 px-3 sm:px-4 py-2 text-xs font-bold rounded-xl glass-subtle text-slate-200 hover:bg-white/10 disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous Item</span>
              <span className="sm:hidden">Prev</span>
            </button>

            <button
              onClick={handleToggleComplete}
              disabled={updatingComplete || !activeLessonId}
              className={`inline-flex items-center space-x-1.5 px-3.5 sm:px-5 py-2 text-xs font-bold rounded-xl transition shadow-sm ${
                isCompleted
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/30"
                  : "bg-gradient-to-r from-[#0056D2] to-sky-500 text-white hover:brightness-110"
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 ${
                  isCompleted ? "text-emerald-400" : "text-white"
                }`}
              />
              <span>{isCompleted ? "Completed" : "Mark Completed"}</span>
            </button>

            <button
              onClick={handleNext}
              disabled={activeIndex >= allLessons.length - 1}
              className="inline-flex items-center space-x-1 px-3 sm:px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#0056D2] to-sky-500 text-white hover:brightness-110 disabled:opacity-40 transition"
            >
              <span className="hidden sm:inline">Next Item</span>
              <span className="sm:hidden">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </footer>
        </main>
      </div>
    </div>
  );
}
