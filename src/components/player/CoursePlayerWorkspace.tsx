/**
 * @module src/components/player/CoursePlayerWorkspace.tsx
 * @description SikshaLive Unified Academic Learning Workspace.
 * Features structured modular syllabus progression, verified cryptographic credentials,
 * synchronized lecture notes, Daily Practice Problems (DPP) arena,
 * 24/7 Academic Doubt Resolution Desk, adaptive bitrate streaming,
 * and live Microsoft Teams lecture integration.
 */
"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SikshaLogo from "@/components/brand/SikshaLogo";
import LiveClassStrip from "@/components/student/LiveClassStrip";
import YouTubeEmbedPlayer from "@/components/player/YouTubeEmbedPlayer";
import { parseYouTubeSource } from "@/lib/youtube";
import {
  ArrowLeft,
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
  Star,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Sun,
  Focus,
  Minimize2,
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
  minVideoWatchPct?: number | null;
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
    slug?: string;
    title: string;
    batchTag: string;
    deliveryMode: string;
    passingScorePct: number;
    requiredCompletionPct: number;
    minVideoWatchPct?: number | null;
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
  initialWatchedPctByLesson?: Record<string, number>;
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
  initialWatchedPctByLesson = {},
  initialLessonId,
  currentUserFullName = "Student Learner",
}: CoursePlayerProps) {
  const router = useRouter();
  const handleExitCourse = () => {
    if (
      typeof window !== "undefined" &&
      window.history.length > 1 &&
      document.referrer &&
      document.referrer.startsWith(window.location.origin) &&
      !document.referrer.includes("/learn/")
    ) {
      router.back();
      return;
    }
    router.push(course.slug ? `/courses/${course.slug}` : "/dashboard");
  };

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const defaultLesson =
    allLessons.find((l) => l.id === initialLessonId) || allLessons[0] || null;

  const [activeLessonId, setActiveLessonId] = useState<string | null>(
    defaultLesson ? defaultLesson.id : null
  );
  const [completedIds, setCompletedIds] = useState<Set<string>>(
    new Set(initialCompletedLessonIds)
  );
  const [watchedPctByLesson, setWatchedPctByLesson] = useState<Record<string, number>>(
    initialWatchedPctByLesson
  );
  const [progressPct, setProgressPct] = useState(initialProgressPct);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [focusSidebarOpen, setFocusSidebarOpen] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [updatingComplete, setUpdatingComplete] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(true);
  const [workspaceFeedback, setWorkspaceFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const lastSyncedPctRef = useRef<Record<string, number>>({ ...initialWatchedPctByLesson });
  const iframeWatchedSecRef = useRef<Record<string, number>>({});
  const nativeVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      setSidebarOpen(true);
    }
    try {
      const savedNight = window.localStorage.getItem("sikshalive-player-night");
      if (savedNight === "1") {
        setNightMode(true);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        if (focusSidebarOpen) {
          setFocusSidebarOpen(false);
          return;
        }
        if (typeof window !== "undefined" && window.innerWidth < 768 && sidebarOpen) {
          setSidebarOpen(false);
          return;
        }
        if (focusMode) {
          setFocusMode(false);
          return;
        }
      }

      if (!isEditable && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "f" || e.key === "F")) {
        setFocusMode((prev) => {
          const next = !prev;
          if (next) setFocusSidebarOpen(false);
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusMode, focusSidebarOpen, sidebarOpen]);

  const toggleNightMode = () => {
    setNightMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("sikshalive-player-night", next ? "1" : "0");
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const toggleFocusMode = () => {
    setFocusMode((prev) => {
      const next = !prev;
      setFocusSidebarOpen(false);
      return next;
    });
  };

  const flashWorkspaceFeedback = (type: "success" | "error", text: string) => {
    setWorkspaceFeedback({ type, text });
    window.setTimeout(() => {
      setWorkspaceFeedback((curr) => (curr?.text === text ? null : curr));
    }, 3500);
  };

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
  const [copilotQuotaLeft, setCopilotQuotaLeft] = useState<number | null>(null);
  const [copilotModeLabel, setCopilotModeLabel] = useState<string>("Gemini Free-Tier Guarded");

  // Live Lecture Comprehension Poll State
  const [pollSelected, setPollSelected] = useState<number | null>(null);
  const [pollSubmitted, setPollSubmitted] = useState(false);
  const [pollVotes, setPollVotes] = useState({ 0: 68, 1: 22, 2: 10 });

  // Video Player Controls
  const [playbackSpeed, setPlaybackSpeed] = useState<string>("1.0x");
  const [isAudioOnlyMode, setIsAudioOnlyMode] = useState(false);

  // Sync speed changes immediately into native recorded/uploaded HTML5 video elements
  useEffect(() => {
    if (!nativeVideoRef.current) return;
    const rate = parseFloat(playbackSpeed.replace("x", ""));
    if (!Number.isNaN(rate)) {
      nativeVideoRef.current.playbackRate = rate;
    }
  }, [playbackSpeed, activeLessonId]);

  // DPP (Daily Practice Problems) State
  const [dppSelectedAnswers, setDppSelectedAnswers] = useState<Record<string, number>>({});
  const [dppSubmitted, setDppSubmitted] = useState(false);

  // 24/7 Academic Doubt Resolution State (Persisted in LocalStorage)
  const [doubts, setDoubts] = useState<
    Array<{
      id: string;
      isOwner?: boolean;
      user: string;
      category: string;
      timestamp: string;
      question: string;
      upvotes: number;
      messages?: Array<{
        id: string;
        senderName: string;
        senderRole: string;
        message: string;
        createdAt: string;
      }>;
      facultyAnswer?: {
        facultyName: string;
        credentials: string;
        answer: string;
        time: string;
      } | null;
    }>
  >([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [sendingReplyId, setSendingReplyId] = useState<string | null>(null);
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

  const effectiveRequiredWatchPct = useMemo(() => {
    if (!activeLesson || activeLesson.type !== "VIDEO") return 0;
    if (activeLesson.minVideoWatchPct !== null && activeLesson.minVideoWatchPct !== undefined) {
      return Math.min(Math.max(activeLesson.minVideoWatchPct, 0), 100);
    }
    if (course.minVideoWatchPct !== null && course.minVideoWatchPct !== undefined) {
      return Math.min(Math.max(course.minVideoWatchPct, 0), 100);
    }
    return 0;
  }, [activeLesson, course.minVideoWatchPct]);

  const currentWatchPct = activeLesson ? watchedPctByLesson[activeLesson.id] ?? 0 : 0;
  const isWatchEligible =
    effectiveRequiredWatchPct <= 0 || isCompleted || currentWatchPct >= effectiveRequiredWatchPct;

  const syncWatchProgress = useCallback(
    async (lessonId: string, pct: number, force = false) => {
      const clamped = Math.min(Math.max(Math.round(pct), 0), 100);
      setWatchedPctByLesson((prev) => ({
        ...prev,
        [lessonId]: Math.max(prev[lessonId] ?? 0, clamped),
      }));

      const lastSynced = lastSyncedPctRef.current[lessonId] ?? 0;
      const crossedThreshold =
        effectiveRequiredWatchPct > 0 &&
        clamped >= effectiveRequiredWatchPct &&
        lastSynced < effectiveRequiredWatchPct;

      if (!force && clamped < lastSynced + 5 && !crossedThreshold) {
        return;
      }

      lastSyncedPctRef.current[lessonId] = Math.max(lastSynced, clamped);
      try {
        const res = await fetch(`/api/lessons/${lessonId}/watch`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ watchedPct: clamped }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json?.data?.watchedPct !== undefined) {
            setWatchedPctByLesson((prev) => ({
              ...prev,
              [lessonId]: Math.max(prev[lessonId] ?? 0, json.data.watchedPct),
            }));
          }
        }
      } catch {
        // Defer safely until next interval or explicit completion sync
      }
    },
    [effectiveRequiredWatchPct]
  );

  // Reset error banner when changing lesson
  useEffect(() => {
    setCompleteError(null);
  }, [activeLessonId]);

  // Listen for Cloudflare Stream iframe timeupdate/ended messages & visible-tab fallback progress
  useEffect(() => {
    if (!activeLesson || activeLesson.type !== "VIDEO") return;
    const rawSrc =
      activeLesson.embedUrl ||
      (activeLesson.streamVideoUid
        ? `https://iframe.videodelivery.net/${activeLesson.streamVideoUid}`
        : "");
    const isNativeVideo =
      Boolean(rawSrc) &&
      (rawSrc.startsWith("/api/learn/") ||
        rawSrc.startsWith("/uploads/") ||
        /\.(mp4|webm|mov)(\?.*)?$/i.test(rawSrc));
    const isYouTubeVideo = Boolean(parseYouTubeSource(rawSrc));
    if (isNativeVideo || isYouTubeVideo) return;

    const lessonId = activeLesson.id;
    const fallbackDurSec = activeLesson.videoDurationSec && activeLesson.videoDurationSec > 0
      ? activeLesson.videoDurationSec
      : 120;

    const onMessage = (ev: MessageEvent) => {
      if (
        !ev.origin.includes("videodelivery.net") &&
        !ev.origin.includes("cloudflarestream.com")
      ) {
        return;
      }
      try {
        const payload = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data;
        if (!payload || typeof payload !== "object") return;
        const cur = Number(payload.currentTime ?? payload.position ?? 0);
        const dur = Number(payload.duration ?? fallbackDurSec);
        if (dur > 0 && cur > 0) {
          const pct = Math.min(100, Math.round((cur / dur) * 100));
          void syncWatchProgress(lessonId, pct);
        } else if (payload.event === "ended" || payload.type === "ended") {
          void syncWatchProgress(lessonId, 100, true);
        }
      } catch {
        // Ignore non-JSON third-party frame messages
      }
    };

    window.addEventListener("message", onMessage);

    // Active visible-tab timer when embedded Stream player doesn't emit cross-origin timeupdate events
    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== "visible" || isAudioOnlyMode) return;
      const nextSec = (iframeWatchedSecRef.current[lessonId] ?? 0) + 4;
      iframeWatchedSecRef.current[lessonId] = nextSec;
      const pct = Math.min(100, Math.round((nextSec / fallbackDurSec) * 100));
      if (pct > 0) {
        void syncWatchProgress(lessonId, pct);
      }
    }, 4000);

    return () => {
      window.removeEventListener("message", onMessage);
      window.clearInterval(intervalId);
    };
  }, [activeLesson, isAudioOnlyMode, syncWatchProgress]);

  // Dynamic DPP Questions for current course and lesson
  const dppQuestions = useMemo(
    () => generateLessonDPPQuestions(course.title, activeLesson?.title || "Masterclass"),
    [course.title, activeLesson?.title]
  );

  // Reset per-lesson interactive comprehension poll & DPP state when switching lectures
  useEffect(() => {
    setPollSelected(null);
    setPollSubmitted(false);
    setDppSelectedAnswers({});
    setDppSubmitted(false);
  }, [activeLessonId]);

  // Load persisted notes, doubts, and discussions from database API
  useEffect(() => {
    let cancelled = false;
    async function loadWorkspace() {
      setWorkspaceLoading(true);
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
      } catch {
        // Non-blocking: workspace remains usable offline if transient fetch fails
      } finally {
        if (!cancelled) setWorkspaceLoading(false);
      }
    }
    loadWorkspace();
    return () => {
      cancelled = true;
    };
  }, [course.id, activeLessonId]);

  const handleToggleComplete = async () => {
    if (!activeLessonId || updatingComplete) return;

    const nextState = !isCompleted;
    setCompleteError(null);

    if (nextState && !isWatchEligible) {
      setCompleteError(
        `Watch at least ${effectiveRequiredWatchPct}% of this lecture video before marking it complete (${currentWatchPct}% watched).`
      );
      return;
    }

    setUpdatingComplete(true);

    try {
      if (nextState && currentWatchPct > 0) {
        await syncWatchProgress(activeLessonId, currentWatchPct, true);
      }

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
      } else {
        setCompleteError(
          data?.error?.message || "Unable to update completion right now."
        );
      }
    } catch {
      setCompleteError("Network error updating completion status.");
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
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json.data) {
        setSavedNotes((prev) => [json.data, ...prev]);
        setNewNoteInput("");
        flashWorkspaceFeedback("success", "Note saved to your study notebook.");
        return;
      }
      flashWorkspaceFeedback("error", json?.error?.message || "Could not save note.");
    } catch {
      flashWorkspaceFeedback("error", "Network error while saving note.");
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
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json.data) {
        setSavedNotes((prev) => [json.data, ...prev]);
        flashWorkspaceFeedback("success", "AI insight pinned to My Notes.");
      } else {
        flashWorkspaceFeedback("error", json?.error?.message || "Could not pin AI insight.");
      }
    } catch {
      flashWorkspaceFeedback("error", "Network error pinning AI insight.");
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
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json.data) {
        setDoubts((prev) => [json.data, ...prev]);
        setNewDoubtQuestion("");
        flashWorkspaceFeedback("success", "Doubt submitted to faculty queue.");
      } else {
        flashWorkspaceFeedback("error", json?.error?.message || "Could not submit doubt.");
      }
    } catch {
      flashWorkspaceFeedback("error", "Network error submitting doubt.");
    }
  };

  const handleReplyDoubt = async (doubtId: string) => {
    const message = (replyDrafts[doubtId] || "").trim();
    if (message.length < 2) return;
    setSendingReplyId(doubtId);
    try {
      const res = await fetch(`/api/learn/${course.id}/workspace`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reply_doubt",
          doubtId,
          message,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json.data) {
        setReplyDrafts((prev) => ({ ...prev, [doubtId]: "" }));
        setDoubts((prev) =>
          prev.map((d) =>
            d.id === doubtId
              ? {
                  ...d,
                  messages: [...(d.messages || []), json.data],
                }
              : d
          )
        );
        flashWorkspaceFeedback("success", "Follow-up reply sent.");
      } else {
        flashWorkspaceFeedback("error", json?.error?.message || "Unable to send reply.");
      }
    } catch {
      flashWorkspaceFeedback("error", "Network error sending reply.");
    } finally {
      setSendingReplyId(null);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentInput.trim() || !activeLessonId) return;
    const text = newCommentInput.trim();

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
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json.data) {
        setDiscussionComments((prev) => [json.data, ...prev]);
        setNewCommentInput("");
        flashWorkspaceFeedback("success", "Comment posted to batch discussion.");
      } else {
        flashWorkspaceFeedback("error", json?.error?.message || "Unable to post comment.");
      }
    } catch {
      flashWorkspaceFeedback("error", "Network error posting comment.");
    }
  };

  const handleAskCopilot = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || !activeLessonId || isCopilotThinking) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setCopilotMessages((prev) => [...prev, { sender: "user", text: clean, timestamp: nowLabel }]);
    setCopilotInput("");
    setIsCopilotThinking(true);

    try {
      const res = await fetch(`/api/learn/${course.id}/copilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: activeLessonId,
          question: clean.slice(0, 300),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "AI Copilot could not answer right now.");
      }

      const mode = json.data?.mode;
      if (mode === "gemini-free") setCopilotModeLabel("Live Gemini Free Tier");
      else if (mode === "cached") setCopilotModeLabel("Cached Lesson Answer");
      else setCopilotModeLabel("Curriculum Study Guide");

      if (typeof json.data?.remainingToday === "number") {
        setCopilotQuotaLeft(json.data.remainingToday);
      }

      setCopilotMessages((prev) => [
        ...prev,
        {
          sender: "copilot",
          text: json.data.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err: any) {
      setCopilotMessages((prev) => [
        ...prev,
        {
          sender: "copilot",
          text: err.message || "Unable to reach AI Copilot right now. Try Instructor Query Chat!",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsCopilotThinking(false);
    }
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

  const isAnyDrawerOpen = focusMode ? focusSidebarOpen : sidebarOpen;

  return (
    <div
      data-player-theme={nightMode ? "night" : "light"}
      data-focus-mode={focusMode ? "on" : "off"}
      className={`flex-1 flex flex-col bg-[#FAFBF8] text-[#084036] transition-colors duration-200 ${
        nightMode ? "player-night" : ""
      } ${
        focusMode
          ? "fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden"
          : "min-h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] md:overflow-hidden"
      }`}
    >
      {/* Top Editorial Navigation Strip */}
      <header className="relative md:sticky md:top-0 glass-nav px-3 sm:px-6 h-14 flex items-center justify-between shrink-0 z-20 md:z-30 gap-2">
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 min-w-0 pr-1">
          <button
            type="button"
            onClick={handleExitCourse}
            aria-label="Exit course player and go back"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#084036] rounded-full bg-white hover:bg-[#F3F2E7] border border-[#E6E8E0] transition shrink-0"
            title="Exit Course Player"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (focusMode) {
                setFocusSidebarOpen((prev) => !prev);
              } else if (typeof window !== "undefined" && window.innerWidth < 768) {
                setSidebarOpen(!sidebarOpen);
              } else {
                setDesktopSidebarOpen(!desktopSidebarOpen);
              }
            }}
            aria-label="Toggle Course Syllabus"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#084036] rounded-full bg-white hover:bg-[#F3F2E7] border border-[#E6E8E0] transition shrink-0"
            title="Show or Hide Syllabus"
          >
            <Menu className="w-3.5 h-3.5 md:hidden" />
            {(focusMode ? focusSidebarOpen : desktopSidebarOpen) ? (
              <PanelLeftClose className="hidden md:block w-3.5 h-3.5 text-[#147A65]" />
            ) : (
              <PanelLeftOpen className="hidden md:block w-3.5 h-3.5 text-[#147A65]" />
            )}
            <span className="hidden sm:inline">Syllabus</span>
          </button>

          {!focusMode && (
            <SikshaLogo
              variant={nightMode ? "dark" : "light"}
              size="sm"
              href="/dashboard"
              className="md:hidden shrink-0"
            />
          )}

          <Link
            href={course.slug ? `/courses/${course.slug}` : "/courses"}
            title="Open Course Details & Reviews"
            className="hidden sm:flex items-center space-x-2 truncate border-l border-[#E6E8E0] md:border-l-0 pl-3 md:pl-1 hover:text-[#147A65] transition"
          >
            {!focusMode && (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#084036] bg-[#8EF3B8] px-2.5 py-0.5 rounded-full shrink-0">
                {course.batchTag}
              </span>
            )}
            <span className="font-semibold text-sm text-[#084036] truncate">
              {course.title}
            </span>
          </Link>
        </div>

        {/* Workspace Controls, Night Theme, Focus Toggle & Completion CTA */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
          {!focusMode && (
            <div className="hidden xl:flex items-center space-x-2 text-xs text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-200">
              <Radio className="w-3.5 h-3.5 text-red-600 animate-pulse" />
              <span className="font-semibold">Live Cohort Session</span>
            </div>
          )}

          {!focusMode && (
            <div className="hidden lg:flex items-center space-x-2 text-xs text-[#4B5B56]">
              <span>Progress:</span>
              <div className="w-20 h-2 bg-[#F3F2E7] border border-[#E6E8E0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#084036] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="font-semibold text-[#084036]">{progressPct}%</span>
            </div>
          )}

          <button
            type="button"
            onClick={toggleNightMode}
            aria-label={nightMode ? "Switch player to Light mode" : "Switch player to Night mode"}
            aria-pressed={nightMode}
            title={nightMode ? "Switch to Light Mode" : "Night Eye-Comfort Mode"}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition shrink-0 ${
              nightMode
                ? "bg-[#8EF3B8] text-[#084036] border-[#8EF3B8] hover:bg-[#74E9A5]"
                : "bg-white text-[#084036] border-[#E6E8E0] hover:bg-[#F3F2E7]"
            }`}
          >
            {nightMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{nightMode ? "Day" : "Night"}</span>
          </button>

          <button
            type="button"
            onClick={toggleFocusMode}
            aria-label={focusMode ? "Exit Focus Mode" : "Enter Focus Mode"}
            aria-pressed={focusMode}
            title={focusMode ? "Exit Focus Mode (Esc or F)" : "Distraction-Free Focus Mode (F)"}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition shrink-0 ${
              focusMode
                ? "bg-[#8EF3B8] text-[#084036] border-[#8EF3B8] hover:bg-[#74E9A5] shadow-sm"
                : "bg-white text-[#084036] border-[#E6E8E0] hover:bg-[#F3F2E7]"
            }`}
          >
            {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Focus className="w-3.5 h-3.5" />}
            <span>{focusMode ? "Exit Focus" : "Focus"}</span>
          </button>

          <button
            onClick={handleToggleComplete}
            disabled={updatingComplete || !activeLessonId || (!isCompleted && !isWatchEligible)}
            title={
              !isCompleted && !isWatchEligible
                ? `Watch at least ${effectiveRequiredWatchPct}% of this video (${currentWatchPct}% watched)`
                : undefined
            }
            className={`inline-flex items-center space-x-1.5 px-3 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition shadow-sm shrink-0 ${
              isCompleted
                ? "bg-[#8EF3B8] text-[#084036] border border-[#084036]/15 hover:bg-[#74E9A5]"
                : !isWatchEligible
                ? "bg-[#F3F2E7] text-[#6D7D77] border border-[#E6E8E0] cursor-not-allowed"
                : "bg-[#084036] text-white hover:bg-[#052E27]"
            }`}
          >
            {!isCompleted && !isWatchEligible ? (
              <Lock className="w-3.5 h-3.5" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {isCompleted
                ? "Completed"
                : !isWatchEligible
                ? `Watch ${effectiveRequiredWatchPct}% (${currentWatchPct}%)`
                : "Mark Complete"}
            </span>
            <span className="sm:hidden">
              {isCompleted ? "Done" : !isWatchEligible ? `${currentWatchPct}/${effectiveRequiredWatchPct}%` : "Complete"}
            </span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar Drawer Backdrop Scrim (Mobile OR Desktop inside Focus Mode) */}
        {isAnyDrawerOpen && (
          <div
            className={`fixed inset-0 bg-[#084036]/45 backdrop-blur-sm z-40 ${
              focusMode ? "" : "md:hidden"
            }`}
            onClick={() => {
              if (focusMode) {
                setFocusSidebarOpen(false);
              } else {
                setSidebarOpen(false);
              }
            }}
          />
        )}

        {/* Left Modular Syllabus Sidebar */}
        <aside
          className={`${
            focusMode
              ? `fixed top-0 bottom-0 left-0 z-50 flex ${
                  focusSidebarOpen ? "translate-x-0" : "-translate-x-full pointer-events-none"
                }`
              : `${sidebarOpen ? "translate-x-0" : "-translate-x-full"} ${
                  desktopSidebarOpen ? "md:flex md:translate-x-0" : "md:hidden"
                } fixed md:static top-0 bottom-0 left-0 md:top-auto md:bottom-auto z-50 md:z-30 flex md:shadow-none`
          } w-[85vw] max-w-[320px] sm:w-80 sm:min-w-[320px] bg-white border-r border-[#E6E8E0] flex-col justify-between transition-transform duration-300 ease-in-out shadow-xl`}
        >
          {/* Sidebar Top: Course Navigation Headings */}
          <div className="p-4 border-b border-[#E6E8E0] bg-[#F3F2E7] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
                Course Syllabus
              </h2>
              <div className="text-sm font-semibold text-[#084036] leading-tight">
                {course.modules.length} Weeks Structured Track
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold text-[#084036] bg-[#8EF3B8] px-2.5 py-0.5 rounded-full">
                SikshaLive Core
              </span>
              <button
                type="button"
                onClick={() => {
                  if (focusMode) {
                    setFocusSidebarOpen(false);
                  } else {
                    setSidebarOpen(false);
                  }
                }}
                aria-label="Close Syllabus Drawer"
                className={`${focusMode ? "" : "md:hidden"} p-1.5 rounded-full bg-white border border-[#E6E8E0] text-[#084036]`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Module / Week List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#E6E8E0]">
            {course.modules.map((mod, modIdx) => (
              <div key={mod.id} className="p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6D7D77] mb-2 flex items-center justify-between">
                  <span className="truncate pr-2">
                    Week {modIdx + 1}: {mod.title}
                  </span>
                  <span className="text-[10px] text-[#6D7D77] font-normal shrink-0">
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
                          if (focusMode) {
                            setFocusSidebarOpen(false);
                          } else if (window.innerWidth < 768) {
                            setSidebarOpen(false);
                          }
                        }}
                        className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left text-xs transition ${
                          isActive
                            ? "bg-[#E7FCEB] border border-[#084036]/25 text-[#084036] font-semibold shadow-sm"
                            : "text-[#4B5B56] hover:bg-[#F3F2E7] hover:text-[#084036] font-normal border border-transparent"
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#9CA9A3] shrink-0" />
                          )}

                          {lesson.type === "VIDEO" ? (
                            <PlayCircle className="w-3.5 h-3.5 text-[#084036] shrink-0" />
                          ) : lesson.type === "TEAMS_SESSION" ? (
                            <Radio className="w-3.5 h-3.5 text-[#147A65] shrink-0" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 text-[#4B5B56] shrink-0" />
                          )}

                          <span className="truncate">{lesson.title}</span>
                        </div>

                        <span className="text-[10px] text-[#6D7D77] shrink-0">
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

          {/* Sidebar Bottom: Graded Assessment + Course Review CTA */}
          <div className="p-3.5 border-t border-[#E6E8E0] bg-[#FAFBF8] space-y-2.5">
            {course.quiz && (
              isQuizUnlocked ? (
                <Link
                  href={`/learn/${course.id}/test`}
                  className="w-full btn-forest text-xs py-2.5 px-4 space-x-2"
                >
                  <Award className="w-4 h-4" />
                  <span>Take Final Graded Exam</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <div className="p-3 rounded-xl bg-[#F3F2E7] border border-[#E6E8E0] text-center space-y-0.5">
                  <div className="inline-flex items-center space-x-1 text-xs font-semibold text-[#084036]">
                    <Lock className="w-3.5 h-3.5 text-[#6D7D77]" />
                    <span>Graded Exam Locked</span>
                  </div>
                  <p className="text-[10px] text-[#4B5B56]">
                    Complete at least {course.requiredCompletionPct}% of syllabus
                    to unlock (current: {progressPct}%)
                  </p>
                </div>
              )
            )}

            <Link
              href={`/courses/${course.slug || course.id}#reviews`}
              className={`w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                progressPct >= 100
                  ? "bg-[#E7FCEB] border-[#8EF3B8] text-[#084036] hover:bg-[#8EF3B8]"
                  : "bg-white border-[#E6E8E0] text-[#4B5B56] hover:text-[#084036] hover:border-[#084036]/30"
              }`}
            >
              <Star className="w-3.5 h-3.5 text-[#147A65]" />
              <span>
                {progressPct >= 100 ? "Rate & Review Course" : "Course Overview & Reviews"}
              </span>
            </Link>
          </div>
        </aside>

        {/* Main Lesson Stage */}
        <main className="flex-1 flex flex-col overflow-y-auto bg-[#FAFBF8]">
          {/* Active Teams Live Class Notification Strip with Countdown & Attendance */}
          {course.teamsSchedule && course.teamsSchedule.isActive && (
            <LiveClassStrip
              courseId={course.id}
              sessionTitle={course.teamsSchedule.sessionTitle}
              teamsMeetingUrl={course.teamsSchedule.teamsMeetingUrl}
              scheduledAt={course.teamsSchedule.scheduledAt}
              compact={focusMode}
            />
          )}

          {/* Active Lesson Viewport */}
          <div
            className={`flex-1 w-full mx-auto transition-all duration-200 ${
              focusMode
                ? "p-3 sm:p-5 md:p-7 max-w-6xl space-y-5"
                : "p-4 sm:p-6 md:p-10 max-w-4xl space-y-6"
            }`}
          >
            {activeLesson ? (
              <div className="space-y-6">
                {/* Lesson Header */}
                <div className="space-y-1.5 pb-4 border-b border-[#E6E8E0]">
                  <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#147A65]">
                    {activeLesson.type === "VIDEO" ? (
                      <>
                        <PlayCircle className="w-4 h-4" />
                        <span>
                          {activeLesson.videoDurationSec && activeLesson.videoDurationSec > 0
                            ? `Video Lecture • ${Math.max(1, Math.round(activeLesson.videoDurationSec / 60))} min`
                            : "Video Lecture"}
                        </span>
                      </>
                    ) : activeLesson.type === "TEAMS_SESSION" ? (
                      <>
                        <Radio className="w-4 h-4" />
                        <span>Interactive Live Classroom • Microsoft Teams</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4" />
                        <span>Reading &amp; Study Notes</span>
                      </>
                    )}
                  </div>

                  <h1 className="text-xl sm:text-2xl md:text-3xl font-headline font-medium text-[#084036] tracking-tight">
                    {activeLesson.title}
                  </h1>
                </div>

                {/* Adaptive Content Stage */}
                {activeLesson.type === "VIDEO" && (
                  <div className="space-y-3">
                    {/* Video Container / Audio Saver Mode */}
                    <div className="aspect-video bg-[#061F1A] border border-[#084036]/20 rounded-2xl overflow-hidden shadow-[0_18px_40px_-16px_rgba(8,64,54,0.28)] flex items-center justify-center relative">
                      {isAudioOnlyMode && (
                        <div className="absolute inset-0 z-10 bg-[#061F1A]/95 p-6 sm:p-8 flex flex-col items-center justify-center text-center text-white space-y-3">
                          <div className="w-16 h-16 rounded-full bg-[#8EF3B8]/20 border border-[#8EF3B8]/50 flex items-center justify-center mx-auto">
                            <Volume2 className="w-8 h-8 text-[#8EF3B8] animate-pulse" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-base">
                              Audio-Only Mode (Video Dimmed)
                            </h4>
                            <p className="text-xs text-[#C9E5DC] mt-1 max-w-sm mx-auto">
                              Lecture audio continues playing beneath this cover so you can listen smoothly without video distraction.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsAudioOnlyMode(false)}
                            className="px-4 py-1.5 rounded-full bg-[#8EF3B8] text-[#084036] text-xs font-semibold hover:bg-[#7CE4A8] transition"
                          >
                            Show Video Again
                          </button>
                        </div>
                      )}
                      {activeLesson.embedUrl || activeLesson.streamVideoUid ? (
                        (() => {
                          const src =
                            activeLesson.embedUrl ||
                            `https://iframe.videodelivery.net/${activeLesson.streamVideoUid}`;
                          const isLocalDev =
                            typeof window !== "undefined" &&
                            (window.location.hostname === "localhost" ||
                              window.location.hostname === "127.0.0.1");
                          const isAllowedSrc =
                            src.startsWith("/api/learn/") ||
                            src.startsWith("/uploads/") ||
                            src.startsWith("https://") ||
                            (isLocalDev &&
                              (src.startsWith("http://localhost:") ||
                                src.startsWith("http://127.0.0.1:")));

                          if (!isAllowedSrc) {
                            return (
                              <div className="text-center p-6 sm:p-8 space-y-2 text-white">
                                <PlayCircle className="w-12 h-12 text-[#8EF3B8] mx-auto" />
                                <h4 className="font-semibold text-base">Video Source Blocked</h4>
                                <p className="text-xs text-white/70 max-w-sm mx-auto">
                                  Only HTTPS, signed Stream, or private platform media URLs are permitted for playback.
                                </p>
                              </div>
                            );
                          }

                          const isNativeStream =
                            src.startsWith("/api/learn/") ||
                            src.startsWith("/uploads/") ||
                            /\.(mp4|webm|mov)(\?.*)?$/i.test(src);

                          if (isNativeStream) {
                            return (
                              <video
                                ref={nativeVideoRef}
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
                                onTimeUpdate={(e) => {
                                  if (!activeLesson) return;
                                  const vid = e.currentTarget;
                                  const dur = vid.duration || activeLesson.videoDurationSec || 0;
                                  if (dur <= 0 || !Number.isFinite(dur)) return;
                                  let covered = 0;
                                  for (let i = 0; i < vid.played.length; i++) {
                                    covered += Math.max(0, vid.played.end(i) - vid.played.start(i));
                                  }
                                  const pct = Math.min(100, Math.round((covered / dur) * 100));
                                  void syncWatchProgress(activeLesson.id, pct);
                                }}
                                onEnded={(e) => {
                                  if (!activeLesson) return;
                                  const vid = e.currentTarget;
                                  const dur = vid.duration || 0;
                                  let covered = 0;
                                  for (let i = 0; i < vid.played.length; i++) {
                                    covered += Math.max(0, vid.played.end(i) - vid.played.start(i));
                                  }
                                  const pct = dur > 0 ? Math.min(100, Math.round((covered / dur) * 100)) : 100;
                                  void syncWatchProgress(activeLesson.id, pct >= 90 ? 100 : pct, true);
                                }}
                                className="w-full h-full object-contain bg-black"
                              />
                            );
                          }

                          const ytSource = parseYouTubeSource(src);
                          if (ytSource) {
                            const rate = parseFloat(playbackSpeed.replace("x", ""));
                            return (
                              <YouTubeEmbedPlayer
                                key={activeLesson.id}
                                source={ytSource}
                                playbackRate={Number.isNaN(rate) ? 1 : rate}
                                fallbackDurationSec={activeLesson.videoDurationSec}
                                onProgress={(pct, forceComplete) => {
                                  if (activeLesson) {
                                    void syncWatchProgress(activeLesson.id, pct, forceComplete);
                                  }
                                }}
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
                          <PlayCircle className="w-12 h-12 text-[#8EF3B8] mx-auto" />
                          <h4 className="font-semibold text-base">Adaptive Video Stream Ready</h4>
                          <p className="text-xs text-[#C9E5DC] max-w-sm">
                            High-definition adaptive lecture playback ready with speed &amp; audio-saver controls.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Player Control Bar */}
                    <div className="p-3 bg-white border border-[#E6E8E0] rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-[#084036]">Speed:</span>
                        <div className="inline-flex rounded-full border border-[#E6E8E0] bg-[#FAFBF8] p-0.5">
                          {["0.75x", "1.0x", "1.25x", "1.5x", "2.0x"].map((speed) => (
                            <button
                              key={speed}
                              onClick={() => setPlaybackSpeed(speed)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                                playbackSpeed === speed
                                  ? "bg-[#084036] text-white"
                                  : "text-[#4B5B56] hover:text-[#084036]"
                              }`}
                            >
                              {speed}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => setIsAudioOnlyMode(!isAudioOnlyMode)}
                        className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full font-semibold transition border ${
                          isAudioOnlyMode
                            ? "bg-[#8EF3B8] text-[#084036] border-[#084036]/20"
                            : "bg-[#FAFBF8] text-[#084036] border-[#E6E8E0] hover:bg-[#F3F2E7]"
                        }`}
                      >
                        {isAudioOnlyMode ? (
                          <>
                            <WifiOff className="w-3.5 h-3.5" />
                            <span>Audio Mode (Active)</span>
                          </>
                        ) : (
                          <>
                            <Wifi className="w-3.5 h-3.5 text-[#4B5B56]" />
                            <span>Bandwidth Saver (Audio Only)</span>
                          </>
                        )}
                      </button>
                    </div>

                    {effectiveRequiredWatchPct > 0 && (
                      <div className="p-3 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          {isWatchEligible ? (
                            <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0" />
                          ) : (
                            <Lock className="w-4 h-4 text-[#084036] shrink-0" />
                          )}
                          <span className="font-medium text-[#084036]">
                            {isWatchEligible
                              ? `Watch goal met (${currentWatchPct}% watched) — Mark Complete unlocked!`
                              : `Watch at least ${effectiveRequiredWatchPct}% of this lecture to unlock Mark as Read (${currentWatchPct}% recorded)`}
                          </span>
                        </div>
                        <div className="w-full sm:w-36 h-2 rounded-full bg-white border border-[#E6E8E0] overflow-hidden shrink-0">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isWatchEligible ? "bg-[#147A65]" : "bg-[#084036]"
                            }`}
                            style={{ width: `${Math.min(currentWatchPct, 100)}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {completeError && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                        {completeError}
                      </div>
                    )}
                  </div>
                )}

                {activeLesson.type === "TEAMS_SESSION" && (
                  <div className="bg-white border border-[#E6E8E0] rounded-2xl p-6 space-y-4 shadow-sm">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#084036] text-[#8EF3B8] flex items-center justify-center shrink-0">
                        <Users className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-base text-[#084036]">
                          Microsoft Teams Cohort Session
                        </h3>
                        <p className="text-xs text-[#4B5B56]">
                          Live interactive coaching session conducted inside verified classroom channel
                        </p>
                      </div>
                    </div>

                    {(() => {
                      const meetingUrl =
                        activeLesson.teamsJoinUrl || course.teamsSchedule?.teamsMeetingUrl;
                      if (!meetingUrl) {
                        return (
                          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-xs font-medium text-[#4B5B56]">
                            <Video className="w-4 h-4 text-[#6D7D77]" />
                            <span>Live Teams meeting URL will be posted before the session begins</span>
                          </div>
                        );
                      }
                      return (
                        <a
                          href={meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-forest text-xs px-5 py-2.5 space-x-2"
                        >
                          <Video className="w-4 h-4" />
                          <span>Launch Microsoft Teams Meeting</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      );
                    })()}
                  </div>
                )}

                {/* Live Comprehension Check Poll (hidden cleanly in Focus Mode) */}
                {!focusMode && (
                  <div className="p-4 sm:p-5 bg-[#F4F3E8] border border-[#E6E8E0] rounded-2xl space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-[#147A65] animate-pulse" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#084036]">
                        Live Cohort Concept Check
                      </span>
                    </div>
                    <span className="text-[11px] text-[#4B5B56] font-medium">
                      {pollSubmitted ? "Your vote is recorded" : "Vote to test your grasp"}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-[#084036]">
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
                              ? "border-[#084036] bg-[#E7FCEB] text-[#084036] font-semibold"
                              : "border-[#E6E8E0] bg-white hover:border-[#084036]/30 text-[#084036]"
                          } disabled:cursor-default`}
                        >
                          {pollSubmitted && (
                            <div
                              className="absolute inset-y-0 left-0 bg-[#8EF3B8]/40 -z-0 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          )}
                          <div className="relative z-10 flex items-center justify-between gap-2">
                            <span className="line-clamp-2 sm:truncate pr-1">{opt}</span>
                            {pollSubmitted && (
                              <span className="font-semibold text-[11px] text-[#084036] shrink-0">
                                {pct}%
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                )}

                {/* SikshaLive 6-Tab Learning Suite */}
                <div className="pt-4 border-t border-[#E6E8E0] space-y-4">
                  {workspaceFeedback && (
                    <div
                      role="status"
                      className={`px-3.5 py-2 rounded-xl border text-xs font-medium ${
                        workspaceFeedback.type === "error"
                          ? "bg-red-50 border-red-200 text-red-700"
                          : "bg-[#E7FCEB] border-[#A7EBC0] text-[#084036]"
                      }`}
                    >
                      {workspaceFeedback.text}
                    </div>
                  )}
                  {workspaceLoading && (
                    <div className="text-[11px] text-[#6D7D77]">Syncing lesson workspace...</div>
                  )}
                  {/* Tab Navigation */}
                  <div className="flex space-x-2 sm:space-x-3 border-b border-[#E6E8E0] pb-2 text-xs font-semibold overflow-x-auto no-scrollbar">
                    <button
                      onClick={() => setActiveStageTab("lecture")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "lecture"
                          ? "border-[#084036] text-[#084036]"
                          : "border-transparent text-[#6D7D77] hover:text-[#084036]"
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Lecture Notes &amp; Handouts</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("copilot")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "copilot"
                          ? "border-[#084036] text-[#084036]"
                          : "border-transparent text-[#6D7D77] hover:text-[#084036]"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#147A65]" />
                      <span>AI Study Copilot</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("dpp")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "dpp"
                          ? "border-[#084036] text-[#084036]"
                          : "border-transparent text-[#6D7D77] hover:text-[#084036]"
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5 text-[#147A65]" />
                      <span>Daily Practice Problems (DPP)</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("doubts")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "doubts"
                          ? "border-[#084036] text-[#084036]"
                          : "border-transparent text-[#6D7D77] hover:text-[#084036]"
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-[#147A65]" />
                      <span>Instructor Query Chat ({doubts.length})</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("notes")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "notes"
                          ? "border-[#084036] text-[#084036]"
                          : "border-transparent text-[#6D7D77] hover:text-[#084036]"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>My Notes ({savedNotes.length})</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("discussion")}
                      className={`pb-2 px-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "discussion"
                          ? "border-[#084036] text-[#084036]"
                          : "border-transparent text-[#6D7D77] hover:text-[#084036]"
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
                        <div className="prose max-w-none whitespace-pre-wrap text-sm text-[#084036] leading-relaxed p-5 sm:p-6 bg-white border border-[#E6E8E0] rounded-2xl shadow-sm">
                          {activeLesson.contentMarkdown}
                        </div>
                      ) : (
                        <div className="p-5 sm:p-6 bg-white border border-[#E6E8E0] rounded-2xl space-y-3 shadow-sm">
                          <h4 className="font-semibold text-sm text-[#084036]">
                            Key Theoretical Derivations &amp; Formulas:
                          </h4>
                          <div className="p-3.5 bg-[#FAFBF8] border border-[#E6E8E0] rounded-xl font-mono text-xs text-[#4B5B56] space-y-1">
                            <p className="text-[#084036] font-semibold">{activeLesson.title} Core Foundation:</p>
                            <p>Primary Invariant: Conservation &amp; Equilibrium Constraints Satisfied</p>
                            <p className="text-[#147A65] font-semibold">
                              Verified Standard: Tested under rigorous academic conditions
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Comprehensive Digital Notes Card */}
                      <div className="p-4 bg-[#F4F3E8] border border-[#E6E8E0] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-1.5 text-xs font-semibold text-[#084036]">
                            <BookOpen className="w-4 h-4" />
                            <span>Comprehensive Study Notes &amp; Derivations</span>
                          </div>
                          <p className="text-xs text-[#4B5B56]">
                            Complete lecture summary with solved derivations, exam tips &amp; formula sheet.
                          </p>
                        </div>
                        <button
                          onClick={handleDownloadNotes}
                          className="btn-forest space-x-1.5 text-xs px-4 py-2 shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Notes (TXT)</span>
                        </button>
                      </div>

                      {/* Downloadable Materials */}
                      {activeLesson.materials && activeLesson.materials.length > 0 && (
                        <div className="space-y-2 pt-2">
                          <h5 className="text-xs font-semibold uppercase tracking-wider text-[#6D7D77]">
                            Official Readings &amp; Syllabus Handouts
                          </h5>
                          {activeLesson.materials.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center justify-between p-3.5 bg-white border border-[#E6E8E0] rounded-xl text-xs shadow-sm"
                            >
                              <div className="flex items-center space-x-2.5 truncate pr-3">
                                <FileText className="w-4 h-4 text-[#084036] shrink-0" />
                                <span className="font-semibold text-[#084036] truncate">{m.fileName}</span>
                                <span className="text-[#6D7D77] text-[11px] shrink-0">
                                  ({(m.fileSizeBytes / 1024 / 1024).toFixed(1)} MB)
                                </span>
                              </div>
                              <a
                                href={m.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center space-x-1 text-[#084036] hover:underline font-semibold shrink-0"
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
                      <div className="p-4 bg-[#F4F3E8] border border-[#E6E8E0] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#084036] bg-[#8EF3B8] px-2.5 py-0.5 rounded-full">
                              SikshaLive Curated DPP
                            </span>
                            <span className="text-xs font-semibold text-[#084036]">
                              Daily Practice Problem Set #{activeIndex + 1}
                            </span>
                          </div>
                          <p className="text-xs text-[#4B5B56]">
                            Solve 3 curated high-yield competitive problems immediately after lecture to lock in concept mastery.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={handleDownloadDPPSheet}
                            className="btn-outline-forest space-x-1 text-xs px-3.5 py-2"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>DPP Sheet</span>
                          </button>
                          <button
                            onClick={handleDownloadDPPSolutions}
                            className="btn-forest space-x-1 text-xs px-3.5 py-2"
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
                              className="p-5 rounded-2xl bg-white border border-[#E6E8E0] shadow-sm space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <span className="font-semibold text-xs text-[#147A65]">
                                  Problem {idx + 1} of {dppQuestions.length}
                                </span>
                                {dppSubmitted && (
                                  <span
                                    className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                                      isCorrect
                                        ? "bg-[#8EF3B8] text-[#084036]"
                                        : "bg-red-100 text-red-700"
                                    }`}
                                  >
                                    {isCorrect ? "Correct (+4)" : "Incorrect (-1)"}
                                  </span>
                                )}
                              </div>

                              <p className="text-sm font-medium text-[#084036]">
                                {q.question}
                              </p>

                              <div className="space-y-2 pt-1">
                                {q.options.map((opt, optIdx) => {
                                  let optionClass =
                                    "p-3 rounded-xl border text-xs text-left w-full transition flex items-center justify-between ";

                                  if (dppSubmitted) {
                                    if (optIdx === q.correctIndex) {
                                      optionClass +=
                                        "bg-[#E7FCEB] border-[#147A65] text-[#084036] font-semibold";
                                    } else if (
                                      selectedOption === optIdx &&
                                      selectedOption !== q.correctIndex
                                    ) {
                                      optionClass +=
                                        "bg-red-50 border-red-300 text-red-700";
                                    } else {
                                      optionClass +=
                                        "bg-[#FAFBF8] border-[#E6E8E0] text-[#6D7D77] opacity-75";
                                    }
                                  } else {
                                    if (selectedOption === optIdx) {
                                      optionClass +=
                                        "bg-[#E7FCEB] border-[#084036] text-[#084036] font-semibold";
                                    } else {
                                      optionClass +=
                                        "bg-[#FAFBF8] border-[#E6E8E0] text-[#084036] hover:bg-white hover:border-[#084036]/30";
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
                                        <Check className="w-4 h-4 text-[#147A65] shrink-0" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {dppSubmitted && (
                                <div className="p-3 bg-[#F3F2E7] border border-[#E6E8E0] rounded-xl text-xs space-y-1">
                                  <span className="font-semibold text-[#084036] block">
                                    Detailed Faculty Derivation:
                                  </span>
                                  <p className="text-[#4B5B56]">{q.explanation}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Submit DPP / Score Bar */}
                        <div className="p-4 bg-white border border-[#E6E8E0] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                          {dppSubmitted ? (
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="text-xs text-[#4B5B56]">
                                Score:{" "}
                                <strong className="text-[#084036] text-base">
                                  {dppScore} / {dppQuestions.length}
                                </strong>
                              </span>
                              <span className="text-xs font-semibold text-[#084036] bg-[#8EF3B8] px-3 py-1 rounded-full">
                                {dppScore === dppQuestions.length
                                  ? "100% Concept Mastery"
                                  : "Review Derivations Above"}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-[#4B5B56]">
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
                                className="btn-outline-forest px-4 py-2 text-xs"
                              >
                                Retake DPP
                              </button>
                            ) : (
                              <button
                                onClick={() => setDppSubmitted(true)}
                                disabled={Object.keys(dppSelectedAnswers).length === 0}
                                className="btn-forest px-5 py-2 text-xs disabled:opacity-40"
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
                      <div className="p-5 rounded-2xl bg-white border border-[#E6E8E0] shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-xs uppercase tracking-wider text-[#084036] flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4 text-[#147A65]" />
                            <span>Ask a Doubt to Faculty &amp; TAs</span>
                          </h4>
                          <span className="text-[10px] text-[#084036] bg-[#8EF3B8] font-semibold px-2.5 py-0.5 rounded-full">
                            24/7 Dedicated Cell
                          </span>
                        </div>

                        <form onSubmit={handlePostDoubt} className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-semibold text-[#084036] block mb-1">
                                Doubt Category
                              </label>
                              <select
                                value={newDoubtCategory}
                                onChange={(e) => setNewDoubtCategory(e.target.value)}
                                className="w-full text-base sm:text-xs px-3 py-2 rounded-xl glass-input"
                              >
                                <option value="Conceptual">Conceptual Doubt</option>
                                <option value="Derivation">Formula Derivation</option>
                                <option value="Calculation">Calculation Mistake</option>
                                <option value="Exam Shortcut">Exam Shortcut Trick</option>
                              </select>
                            </div>

                            <div>
                              <label className="text-[11px] font-semibold text-[#084036] block mb-1">
                                Video Timestamp / Topic
                              </label>
                              <input
                                type="text"
                                value={doubtTimestamp}
                                onChange={(e) => setDoubtTimestamp(e.target.value)}
                                placeholder="e.g. @ 14:22 in Lecture"
                                className="w-full text-base sm:text-xs px-3 py-2 rounded-xl glass-input"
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
                              className="btn-forest px-5 py-2 text-xs disabled:opacity-40"
                            >
                              Submit Doubt to Faculty
                            </button>
                          </div>
                        </form>
                      </div>

                      {/* Filterable Doubt Stream */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#4B5B56]">
                          <span>Active Doubts in this Lecture ({doubts.length})</span>
                          <span className="text-[#147A65]">Verified Answers</span>
                        </div>

                        {doubts.length === 0 ? (
                          <div className="p-8 text-center text-xs text-[#6D7D77] bg-[#F4F3E8] border border-[#E6E8E0] rounded-2xl">
                            No doubts asked yet for this lecture. Submit your question above for 24/7 academic faculty resolution.
                          </div>
                        ) : (
                          doubts.map((d) => (
                            <div
                              key={d.id}
                              className="p-4 rounded-2xl bg-white border border-[#E6E8E0] shadow-sm space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div className="flex items-center space-x-2">
                                  <span className="font-semibold text-[#084036]">{d.user}</span>
                                  <span className="text-[10px] text-[#4B5B56] font-mono bg-[#F3F2E7] px-2 py-0.5 rounded-full">
                                    {d.timestamp}
                                  </span>
                                </div>
                                <span className="text-[10px] font-semibold text-[#084036] bg-[#8EF3B8]/50 px-2.5 py-0.5 rounded-full">
                                  {d.category}
                                </span>
                              </div>

                              <p className="text-xs font-medium text-[#084036]">
                                {d.question}
                              </p>

                              {/* Threaded Instructor <-> Student Chat Messages */}
                              {d.messages && d.messages.length > 0 ? (
                                <div className="space-y-2 pt-1">
                                  {d.messages.map((m) => (
                                    <div
                                      key={m.id}
                                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                                        m.senderRole === "ADMIN"
                                          ? "bg-[#E7FCEB] border-[#A7EBC0] text-[#084036]"
                                          : "bg-[#F3F2E7] border-[#E6E8E0] text-[#084036] ml-4"
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="font-semibold flex items-center gap-1.5">
                                          {m.senderRole === "ADMIN" && (
                                            <GraduationCap className="w-3.5 h-3.5 text-[#084036]" />
                                          )}
                                          <span>{m.senderName}</span>
                                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/80 text-[#084036]">
                                            {m.senderRole === "ADMIN" ? "Instructor" : "Student"}
                                          </span>
                                        </span>
                                        <span className="text-[10px] text-[#4B5B56]">
                                          {new Date(m.createdAt).toLocaleString([], {
                                            month: "short",
                                            day: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          })}
                                        </span>
                                      </div>
                                      <p className="leading-relaxed whitespace-pre-wrap">{m.message}</p>
                                    </div>
                                  ))}
                                </div>
                              ) : d.facultyAnswer ? (
                                <div className="p-3.5 bg-[#E7FCEB] border border-[#A7EBC0] rounded-xl space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center space-x-2">
                                      <GraduationCap className="w-4 h-4 text-[#084036]" />
                                      <span className="text-xs font-semibold text-[#084036]">
                                        {d.facultyAnswer.facultyName}
                                      </span>
                                      <span className="text-[10px] text-[#4B5B56] font-medium">
                                        ({d.facultyAnswer.credentials})
                                      </span>
                                    </div>
                                    <span className="text-[10px] font-semibold text-white bg-[#084036] px-2.5 py-0.5 rounded-full">
                                      RESOLVED BY FACULTY
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#084036] leading-relaxed">
                                    {d.facultyAnswer.answer}
                                  </p>
                                </div>
                              ) : (
                                <div className="p-2.5 bg-[#FFF8E6] border border-[#F4DF9F] rounded-xl text-[11px] text-[#7A5400] flex items-center justify-between">
                                  <span>Instructor notified • Awaiting direct chat response</span>
                                  <span className="font-semibold">Open Thread</span>
                                </div>
                              )}

                              {d.isOwner && (
                                <div className="flex gap-2 pt-1">
                                  <input
                                    type="text"
                                    value={replyDrafts[d.id] || ""}
                                    onChange={(e) =>
                                      setReplyDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleReplyDoubt(d.id);
                                      }
                                    }}
                                    placeholder="Reply directly to instructor (notifies admin immediately)..."
                                    className="flex-1 text-xs px-3 py-2 rounded-xl glass-input"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleReplyDoubt(d.id)}
                                    disabled={sendingReplyId === d.id || (replyDrafts[d.id] || "").trim().length < 2}
                                    className="btn-forest px-4 py-2 text-xs disabled:opacity-40 shrink-0"
                                  >
                                    {sendingReplyId === d.id ? "Sending..." : "Send"}
                                  </button>
                                </div>
                              )}

                              <div className="flex items-center space-x-3 pt-1 text-xs text-[#6D7D77]">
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
                                      const res = await fetch(`/api/learn/${course.id}/workspace`, {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ action: "upvote_doubt", doubtId: d.id }),
                                      });
                                      if (!res.ok) {
                                        setDoubts((prev) =>
                                          prev.map((item) =>
                                            item.id === d.id
                                              ? { ...item, upvotes: Math.max(0, item.upvotes - 1) }
                                              : item
                                          )
                                        );
                                      }
                                    } catch {
                                      setDoubts((prev) =>
                                        prev.map((item) =>
                                          item.id === d.id
                                            ? { ...item, upvotes: Math.max(0, item.upvotes - 1) }
                                            : item
                                        )
                                      );
                                    }
                                  }}
                                  className="inline-flex items-center space-x-1 hover:text-[#084036] font-semibold transition"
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
                          <h4 className="text-xs font-semibold text-[#084036]">Course Study Notes</h4>
                          <p className="text-[11px] text-[#6D7D77]">Save timestamped lecture notes, formula sheets, and AI insights</p>
                        </div>
                        {savedNotes.length > 0 && (
                          <button
                            type="button"
                            onClick={handleExportNotes}
                            className="btn-mint gap-1.5 px-3 py-1.5 text-[11px]"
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
                          className="btn-forest px-5 py-2.5 text-xs shrink-0"
                        >
                          Save Note
                        </button>
                      </form>

                      <div className="space-y-2">
                        {savedNotes.length === 0 ? (
                          <div className="p-8 text-center text-xs text-[#6D7D77] bg-[#F4F3E8] border border-[#E6E8E0] rounded-2xl">
                            You haven&apos;t saved any notes for this lesson yet. Type above to record important points.
                          </div>
                        ) : (
                          savedNotes.map((note) => (
                            <div
                              key={note.id}
                              className="p-3.5 bg-white border border-[#E6E8E0] rounded-xl text-xs space-y-1 shadow-sm"
                            >
                              <span className="text-[10px] font-semibold text-[#147A65] uppercase">
                                {note.timestamp}
                              </span>
                              <p className="text-[#084036]">{note.text}</p>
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
                          className="btn-forest px-5 py-2.5 text-xs shrink-0"
                        >
                          Post
                        </button>
                      </form>

                      <div className="space-y-2">
                        {discussionComments.length === 0 ? (
                          <div className="p-8 text-center text-xs text-[#6D7D77] bg-[#F4F3E8] border border-[#E6E8E0] rounded-2xl">
                            No comments yet. Start a discussion with your peers and academic faculty!
                          </div>
                        ) : (
                          discussionComments.map((com) => (
                            <div
                              key={com.id}
                              className="p-3.5 bg-white border border-[#E6E8E0] rounded-xl text-xs space-y-1 shadow-sm"
                            >
                              <div className="flex items-center justify-between text-[11px] text-[#6D7D77]">
                                <span className="font-semibold text-[#084036]">{com.user}</span>
                                <span>{com.time}</span>
                              </div>
                              <p className="text-[#4B5B56]">{com.text}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 6: AI Study Copilot (SikshaLive AI Tutor) */}
                  {activeStageTab === "copilot" && (
                    <div className="space-y-4">
                      {/* Free-Tier Anti-Abuse Quota Strip */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-[#F4F3E8] border border-[#E6E8E0] rounded-2xl px-4 py-2 text-[#4B5B56]">
                        <span className="font-semibold text-[#084036]">{copilotModeLabel}</span>
                        <span>
                          {copilotQuotaLeft !== null
                            ? `${copilotQuotaLeft}/10 daily prompts left`
                            : "Lesson-scoped • Up to 10 prompts/day (300 chars max)"}
                        </span>
                      </div>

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
                            className="px-3.5 py-1.5 rounded-full border border-[#084036]/20 bg-[#8EF3B8]/40 hover:bg-[#8EF3B8] text-[#084036] font-semibold text-[11px] transition"
                          >
                            {prompt.label}
                          </button>
                        ))}
                      </div>

                      {/* Chat Messages Log */}
                      <div className="space-y-3 max-h-96 overflow-y-auto p-4 bg-white border border-[#E6E8E0] rounded-2xl shadow-sm">
                        {copilotMessages.map((msg, idx) => (
                          <div
                            key={idx}
                            className={`flex items-start space-x-2.5 ${
                              msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
                            }`}
                          >
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold ${
                                msg.sender === "user"
                                  ? "bg-[#084036] text-white"
                                  : "bg-[#8EF3B8] text-[#084036]"
                              }`}
                            >
                              {msg.sender === "user" ? "You" : <Sparkles className="w-3.5 h-3.5" />}
                            </div>

                            <div
                              className={`p-3.5 rounded-2xl max-w-xl text-xs space-y-1.5 ${
                                msg.sender === "user"
                                  ? "bg-[#084036] text-white rounded-tr-none"
                                  : "bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] rounded-tl-none"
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
                                <div className="pt-2 border-t border-[#E6E8E0] flex items-center justify-end">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveCopilotToNotes(msg.text)}
                                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#084036] bg-white hover:bg-[#8EF3B8] border border-[#E6E8E0] px-2.5 py-1 rounded-full transition"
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
                          <div className="flex items-center space-x-2 text-xs text-[#6D7D77] italic p-2">
                            <Sparkles className="w-3.5 h-3.5 text-[#147A65] animate-spin" />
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
                          maxLength={300}
                          value={copilotInput}
                          onChange={(e) => setCopilotInput(e.target.value)}
                          placeholder="Ask a lesson question (max 300 chars)..."
                          className="flex-1 px-4 py-2.5 text-xs rounded-xl glass-input"
                        />
                        <button
                          type="submit"
                          disabled={isCopilotThinking || !copilotInput.trim()}
                          className="btn-forest px-5 py-2.5 text-xs disabled:opacity-50 space-x-1.5 shrink-0"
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
              <div className="text-center py-20 text-[#6D7D77]">
                <p>No lesson selected or course is empty.</p>
              </div>
            )}
          </div>

          {/* Bottom Editorial Action Bar */}
          <footer className="glass-nav border-t border-b-0 border-[#E6E8E0] px-3 sm:px-6 py-3 flex items-center justify-between gap-2 sticky bottom-0 z-20">
            <button
              onClick={handlePrevious}
              disabled={activeIndex <= 0}
              className="btn-outline-forest space-x-1 px-4 py-2 text-xs disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous Item</span>
              <span className="sm:hidden">Prev</span>
            </button>

            <button
              onClick={handleToggleComplete}
              disabled={updatingComplete || !activeLessonId || (!isCompleted && !isWatchEligible)}
              title={
                !isCompleted && !isWatchEligible
                  ? `Watch at least ${effectiveRequiredWatchPct}% of this video (${currentWatchPct}% watched)`
                  : undefined
              }
              className={`inline-flex items-center space-x-1.5 px-4 sm:px-5 py-2 text-xs font-semibold rounded-full transition shadow-sm ${
                isCompleted
                  ? "bg-[#8EF3B8] text-[#084036] hover:bg-[#74E9A5]"
                  : !isWatchEligible
                  ? "bg-[#F3F2E7] text-[#6D7D77] border border-[#E6E8E0] cursor-not-allowed"
                  : "bg-[#084036] text-white hover:bg-[#052E27]"
              }`}
            >
              {!isCompleted && !isWatchEligible ? (
                <Lock className="w-4 h-4" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>
                {isCompleted
                  ? "Completed"
                  : !isWatchEligible
                  ? `Watch ${effectiveRequiredWatchPct}% (${currentWatchPct}%)`
                  : "Mark Completed"}
              </span>
            </button>

            <button
              onClick={handleNext}
              disabled={activeIndex >= allLessons.length - 1}
              className="btn-forest space-x-1 px-4 py-2 text-xs disabled:opacity-40"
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
