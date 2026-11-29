/**
 * @module src/components/player/CoursePlayerWorkspace.tsx
 * @description Coursera + Physics Wallah (PW) Hybrid Course Workspace.
 * Blends Coursera's structured week-by-week syllabus progression, verified certificates,
 * and academic note-taking with Physics Wallah's Daily Practice Problems (DPP) interactive arena,
 * 24/7 Doubt Resolution Engine (Saarthi), Kota-style handwritten lecture notes,
 * adaptive bitrate/bandwidth saver, and live Microsoft Teams broadcast.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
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
}

// Sample DPP question structure
interface DPPQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const DEFAULT_DPP_QUESTIONS: DPPQuestion[] = [
  {
    id: "dpp-1",
    question:
      "A uniform solid sphere and a thin hollow cylinder of identical mass and radius roll down an incline of angle θ without slipping. Which reaches the bottom first?",
    options: [
      "Solid Sphere (Smaller rotational inertia I = 0.4 MR²)",
      "Hollow Cylinder (Larger rotational inertia I = MR²)",
      "Both reach at the exact same instant",
      "Depends on the roughness coefficient μ of the plane",
    ],
    correctIndex: 0,
    explanation:
      "Linear acceleration a = g sin(θ) / (1 + I / MR²). For a solid sphere, I/MR² = 0.4 => a = 5/7 g sin(θ) ≈ 0.714 g sin(θ). For a hollow cylinder, I/MR² = 1.0 => a = 0.5 g sin(θ). Thus, the solid sphere accelerates faster and reaches first.",
  },
  {
    id: "dpp-2",
    question:
      "What is the minimum coefficient of static friction (μ_s) required for pure rolling of a solid cylinder on an inclined plane of angle θ?",
    options: [
      "(1/3) tan(θ)",
      "(1/2) tan(θ)",
      "(2/3) tan(θ)",
      "tan(θ)",
    ],
    correctIndex: 0,
    explanation:
      "For a solid cylinder (I = 1/2 MR²), the required friction force is f_s = (1/3) Mg sin(θ). Normal force N = Mg cos(θ). Pure rolling requires f_s ≤ μ_s N ⇒ (1/3) Mg sin(θ) ≤ μ_s Mg cos(θ) ⇒ μ_s ≥ (1/3) tan(θ).",
  },
  {
    id: "dpp-3",
    question:
      "If the angular momentum L of a rotating flywheel is doubled while keeping its rotational kinetic energy K constant, its moment of inertia I must:",
    options: [
      "Remain unchanged",
      "Increase by a factor of 2",
      "Increase by a factor of 4",
      "Decrease by half",
    ],
    correctIndex: 2,
    explanation:
      "Rotational kinetic energy K = L² / (2 I) ⇒ I = L² / (2 K). If L is doubled (2L) and K is constant, I' = (2L)² / (2 K) = 4 [L² / (2 K)] = 4 I.",
  },
];

export default function CoursePlayerWorkspace({
  course,
  initialProgressPct,
  initialCompletedLessonIds,
  initialLessonId,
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
    "lecture" | "dpp" | "doubts" | "notes" | "discussion"
  >("lecture");

  // Video Player Controls
  const [playbackSpeed, setPlaybackSpeed] = useState<string>("1.0x");
  const [isAudioOnlyMode, setIsAudioOnlyMode] = useState(false);

  // DPP (Daily Practice Problems) State
  const [dppSelectedAnswers, setDppSelectedAnswers] = useState<Record<string, number>>({});
  const [dppSubmitted, setDppSubmitted] = useState(false);

  // PW 24/7 Doubt Resolution Engine State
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
  >([
    {
      id: "d-1",
      user: "Aarav Sharma • Student",
      category: "Conceptual",
      timestamp: "@ 14:22 in Lecture",
      question:
        "Why do we take torque about the Instantaneous Center of Zero Velocity (ICOR) instead of the center of mass in rolling on an incline?",
      upvotes: 42,
      facultyAnswer: {
        facultyName: "Er. Alok Sir",
        credentials: "Ex-IIT Delhi Faculty Lead",
        answer:
          "Because the instantaneous point of contact has zero velocity! Calculating torque about ICOR eliminates the unknown normal force and static friction forces entirely, giving a direct 1-step equation: τ_ICOR = I_ICOR · α.",
        time: "Answered by Faculty",
      },
    },
    {
      id: "d-2",
      user: "Priya Patel • Aspirant",
      category: "Derivation",
      timestamp: "@ 28:10 in Lecture",
      question:
        "Is mechanical energy completely conserved during pure rolling if static friction is continuously acting on the body?",
      upvotes: 29,
      facultyAnswer: {
        facultyName: "Dr. Ananya Ray",
        credentials: "SikshaLive Senior Academician",
        answer:
          "Yes! In pure rolling without slipping, the instantaneous contact point is at rest. The displacement of the point of application of static friction is zero while it acts (ds = 0). Therefore, the work done by static friction is W = ∫ f · ds = 0, so mechanical energy is conserved.",
        time: "Answered by Faculty",
      },
    },
  ]);
  const [newDoubtCategory, setNewDoubtCategory] = useState("Conceptual");
  const [newDoubtQuestion, setNewDoubtQuestion] = useState("");
  const [doubtTimestamp, setDoubtTimestamp] = useState("@ 12:45");

  // Coursera Notes state
  const [savedNotes, setSavedNotes] = useState<
    Array<{ id: string; text: string; timestamp: string }>
  >([
    {
      id: "n1",
      text: "Theorem: Parallel axis theorem I = I_cm + M·d² requires displacement d measured strictly normal to the centroidal axis.",
      timestamp: "12:44 in Lecture",
    },
  ]);
  const [newNoteInput, setNewNoteInput] = useState("");

  // Coursera Discussion state
  const [discussionComments, setDiscussionComments] = useState<
    Array<{ id: string; user: string; text: string; time: string; upvotes: number }>
  >([
    {
      id: "c1",
      user: "Rohan V. • IIT JEE Batch",
      text: "Has anyone attempted DPP problem #2? The friction factor (1/3) tan(theta) seems tricky at high angles.",
      time: "2 hours ago",
      upvotes: 8,
    },
    {
      id: "c2",
      user: "Er. Alok Sir • Lead Faculty",
      text: "Notice that if tan(theta) exceeds 3*mu_s, slipping occurs immediately! We cover slipping dynamics in Week 2.",
      time: "1 hour ago",
      upvotes: 19,
    },
  ]);
  const [newCommentInput, setNewCommentInput] = useState("");

  const activeLesson = allLessons.find((l) => l.id === activeLessonId) || null;
  const activeIndex = allLessons.findIndex((l) => l.id === activeLessonId);
  const isCompleted = activeLessonId ? completedIds.has(activeLessonId) : false;
  const isQuizUnlocked = progressPct >= course.requiredCompletionPct;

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

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteInput.trim()) return;
    setSavedNotes([
      ...savedNotes,
      {
        id: `note-${Date.now()}`,
        text: newNoteInput.trim(),
        timestamp: "Lesson Note",
      },
    ]);
    setNewNoteInput("");
  };

  const handlePostDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoubtQuestion.trim()) return;
    setDoubts([
      {
        id: `doubt-${Date.now()}`,
        user: "You (Student Learner)",
        category: newDoubtCategory,
        timestamp: doubtTimestamp,
        question: newDoubtQuestion.trim(),
        upvotes: 1,
        facultyAnswer: null,
      },
      ...doubts,
    ]);
    setNewDoubtQuestion("");
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentInput.trim()) return;
    setDiscussionComments([
      ...discussionComments,
      {
        id: `com-${Date.now()}`,
        user: "You (Student Learner)",
        text: newCommentInput.trim(),
        time: "Just now",
        upvotes: 0,
      },
    ]);
    setNewCommentInput("");
  };

  const dppScore = Object.entries(dppSelectedAnswers).reduce(
    (acc, [qId, optIdx]) => {
      const q = DEFAULT_DPP_QUESTIONS.find((item) => item.id === qId);
      return q && q.correctIndex === optIdx ? acc + 1 : acc;
    },
    0
  );

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] overflow-hidden bg-white text-[#1F1F1F]">
      {/* Top Navigation Strip */}
      <header className="bg-white border-b border-[#E1E6EB] px-4 sm:px-6 h-14 flex items-center justify-between shrink-0 shadow-sm z-20">
        <div className="flex items-center space-x-4 min-w-0 pr-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition shrink-0"
            title="Toggle Course Syllabus"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center space-x-1 text-xs font-bold text-[#0056D2] hover:underline shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Course Home</span>
          </Link>

          <div className="flex items-center space-x-2 truncate border-l border-slate-200 pl-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0056D2] bg-[#EBF3FF] px-2 py-0.5 rounded shrink-0">
              {course.batchTag}
            </span>
            <span className="font-bold text-sm text-[#1F1F1F] truncate">
              {course.title}
            </span>
          </div>
        </div>

        {/* Live Attendance Wave & Completion CTA */}
        <div className="flex items-center space-x-4 shrink-0">
          <div className="hidden lg:flex items-center space-x-2 text-xs text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
            <Radio className="w-3.5 h-3.5 animate-pulse text-red-600" />
            <span className="font-bold">3,842 in Class</span>
          </div>

          <div className="hidden md:flex items-center space-x-2 text-xs text-[#5E5E5E]">
            <span>Progress:</span>
            <div className="w-20 h-1.5 bg-[#E1E6EB] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0056D2] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-bold text-[#0056D2]">{progressPct}%</span>
          </div>

          <button
            onClick={handleToggleComplete}
            disabled={updatingComplete || !activeLessonId}
            className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition shadow-sm ${
              isCompleted
                ? "bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100"
                : "bg-[#0056D2] text-white hover:bg-[#00419E]"
            }`}
          >
            <CheckCircle2
              className={`w-3.5 h-3.5 ${
                isCompleted ? "text-emerald-600" : "text-white"
              }`}
            />
            <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Coursera Week-by-Week Syllabus Navigation Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          } fixed md:static inset-y-14 md:inset-auto z-30 w-80 min-w-[320px] max-w-[320px] bg-[#F5F7FA] border-r border-[#E1E6EB] flex flex-col justify-between transition-transform duration-300 ease-in-out shadow-sm`}
        >
          {/* Sidebar Top: Course Navigation Headings */}
          <div className="p-4 border-b border-[#E1E6EB] bg-white flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#5E5E5E]">
                Course Syllabus
              </h2>
              <div className="text-sm font-bold text-[#1F1F1F] leading-tight">
                {course.modules.length} Weeks Structured Track
              </div>
            </div>
            <span className="text-[10px] font-bold text-[#0056D2] bg-[#EBF3FF] px-2 py-0.5 rounded">
              PW + Coursera
            </span>
          </div>

          {/* Scrollable Module / Week List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#E1E6EB]">
            {course.modules.map((mod, modIdx) => (
              <div key={mod.id} className="p-3 bg-white">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5E5E5E] mb-2 flex items-center justify-between">
                  <span>
                    Week {modIdx + 1}: {mod.title}
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">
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
                        className={`w-full p-2.5 rounded-md flex items-center justify-between text-left text-xs transition ${
                          isActive
                            ? "bg-[#EBF3FF] border-l-4 border-[#0056D2] text-[#0056D2] font-bold shadow-sm"
                            : "text-[#1F1F1F] hover:bg-[#F5F7FA] font-normal"
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                          )}

                          {lesson.type === "VIDEO" ? (
                            <PlayCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          ) : lesson.type === "TEAMS_SESSION" ? (
                            <Radio className="w-3.5 h-3.5 text-[#0056D2] shrink-0" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          )}

                          <span className="truncate">{lesson.title}</span>
                        </div>

                        <span className="text-[10px] text-[#5E5E5E] shrink-0">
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
            <div className="p-3.5 border-t border-[#E1E6EB] bg-white">
              {isQuizUnlocked ? (
                <Link
                  href={`/learn/${course.id}/test`}
                  className="w-full inline-flex items-center justify-center space-x-2 bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs py-2.5 px-4 rounded-md shadow-sm transition"
                >
                  <Award className="w-4 h-4" />
                  <span>Take Final Graded Exam</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <div className="p-2.5 rounded-md bg-[#F5F7FA] border border-[#E1E6EB] text-center space-y-0.5">
                  <div className="inline-flex items-center space-x-1 text-xs font-bold text-[#5E5E5E]">
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Graded Exam Locked</span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Complete at least {course.requiredCompletionPct}% of syllabus
                    to unlock (current: {progressPct}%)
                  </p>
                </div>
              )}
            </div>
          )}
        </aside>

        {/* Main Lesson Stage */}
        <main className="flex-1 flex flex-col overflow-y-auto bg-white">
          {/* Active Teams Live Class Notification Strip */}
          {course.teamsSchedule && course.teamsSchedule.isActive && (
            <div className="bg-[#002766] text-white px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-inner">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                    <Radio className="w-3 h-3 text-red-600 animate-pulse" />
                    <span>LIVE ON MICROSOFT TEAMS</span>
                  </span>
                  <span className="text-xs text-amber-300 font-bold">
                    {course.teamsSchedule.sessionTitle}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Interactive lecture with Er. Alok Sir • Live doubts &amp; problem clearing
                </p>
              </div>

              <a
                href={course.teamsSchedule.teamsMeetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs px-4 py-2 rounded-md shadow transition self-start sm:self-auto"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Join on Microsoft Teams</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Active Lesson Viewport */}
          <div className="flex-1 p-6 sm:p-10 max-w-4xl w-full mx-auto space-y-6">
            {activeLesson ? (
              <div className="space-y-6">
                {/* Lesson Header */}
                <div className="space-y-1 pb-4 border-b border-[#E1E6EB]">
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#5E5E5E]">
                    {activeLesson.type === "VIDEO" ? (
                      <>
                        <PlayCircle className="w-4 h-4 text-[#0056D2]" />
                        <span>Video Lecture • 45 min</span>
                      </>
                    ) : activeLesson.type === "TEAMS_SESSION" ? (
                      <>
                        <Radio className="w-4 h-4 text-[#0056D2]" />
                        <span>Interactive Live Classroom • Microsoft Teams</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 text-amber-600" />
                        <span>Reading &amp; Study Notes • 15 min</span>
                      </>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-bold text-[#1F1F1F] tracking-tight">
                    {activeLesson.title}
                  </h1>
                </div>

                {/* Adaptive Content Stage */}
                {activeLesson.type === "VIDEO" && (
                  <div className="space-y-3">
                    {/* Video Container / Audio Saver Mode */}
                    <div className="aspect-video bg-black rounded-lg overflow-hidden shadow-md flex items-center justify-center relative">
                      {isAudioOnlyMode ? (
                        <div className="p-8 text-center text-white space-y-3">
                          <div className="w-16 h-16 rounded-full bg-[#0056D2]/30 border border-[#0056D2] flex items-center justify-center mx-auto">
                            <Volume2 className="w-8 h-8 text-[#0056D2] animate-pulse" />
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
                        <iframe
                          src={`https://iframe.videodelivery.net/${activeLesson.streamVideoUid}`}
                          className="w-full h-full border-0"
                          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                          allowFullScreen
                        />
                      ) : (
                        <div className="text-center p-8 space-y-2 text-white">
                          <PlayCircle className="w-12 h-12 text-[#0056D2] mx-auto" />
                          <h4 className="font-bold text-base">Cloudflare Stream Adaptive Video</h4>
                          <p className="text-xs text-slate-400 max-w-sm">
                            High-definition adaptive bitrate lecture ready with subtitle sync.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* PW & Coursera Player Control Bar */}
                    <div className="p-3 bg-[#F5F7FA] border border-[#E1E6EB] rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
                      {/* Speed Controller */}
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-[#5E5E5E]">Speed:</span>
                        <div className="inline-flex rounded-md border border-[#E1E6EB] bg-white p-0.5">
                          {["0.75x", "1.0x", "1.25x", "1.5x", "2.0x"].map((speed) => (
                            <button
                              key={speed}
                              onClick={() => setPlaybackSpeed(speed)}
                              className={`px-2 py-1 rounded text-[11px] font-bold transition ${
                                playbackSpeed === speed
                                  ? "bg-[#0056D2] text-white"
                                  : "text-[#5E5E5E] hover:text-[#1F1F1F]"
                              }`}
                            >
                              {speed}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Bandwidth Saver / Audio-Only Toggle (Signature PW Feature) */}
                      <button
                        onClick={() => setIsAudioOnlyMode(!isAudioOnlyMode)}
                        className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md font-bold transition border ${
                          isAudioOnlyMode
                            ? "bg-amber-100 text-amber-800 border-amber-300"
                            : "bg-white text-slate-700 border-[#E1E6EB] hover:bg-slate-50"
                        }`}
                      >
                        {isAudioOnlyMode ? (
                          <>
                            <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                            <span>Audio Mode (Active)</span>
                          </>
                        ) : (
                          <>
                            <Wifi className="w-3.5 h-3.5 text-slate-500" />
                            <span>Bandwidth Saver (Audio Only)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {activeLesson.type === "TEAMS_SESSION" && (
                  <div className="bg-[#F5F7FA] border border-[#E1E6EB] rounded-lg p-6 space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-lg bg-[#0056D2] text-white flex items-center justify-center">
                        <Users className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-[#1F1F1F]">
                          Microsoft Teams Cohort Session
                        </h3>
                        <p className="text-xs text-[#5E5E5E]">
                          Live interactive coaching session conducted inside verified classroom channel
                        </p>
                      </div>
                    </div>

                    <a
                      href={activeLesson.teamsJoinUrl || course.teamsSchedule?.teamsMeetingUrl || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs px-5 py-2.5 rounded-md shadow-sm transition"
                    >
                      <Video className="w-4 h-4" />
                      <span>Launch Microsoft Teams Meeting</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {/* Coursera + PW 5-Tab Learning Suite */}
                <div className="pt-4 border-t border-[#E1E6EB] space-y-4">
                  {/* Tab Navigation */}
                  <div className="flex space-x-2 sm:space-x-4 border-b border-[#E1E6EB] pb-2 text-xs font-bold overflow-x-auto">
                    <button
                      onClick={() => setActiveStageTab("lecture")}
                      className={`pb-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "lecture"
                          ? "border-[#0056D2] text-[#0056D2]"
                          : "border-transparent text-[#5E5E5E] hover:text-[#1F1F1F]"
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Lecture Notes &amp; Handouts</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("dpp")}
                      className={`pb-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "dpp"
                          ? "border-[#0056D2] text-[#0056D2]"
                          : "border-transparent text-[#5E5E5E] hover:text-[#1F1F1F]"
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>Daily Practice Problems (DPP)</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("doubts")}
                      className={`pb-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "doubts"
                          ? "border-[#0056D2] text-[#0056D2]"
                          : "border-transparent text-[#5E5E5E] hover:text-[#1F1F1F]"
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-purple-600" />
                      <span>24/7 Doubt Engine ({doubts.length})</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("notes")}
                      className={`pb-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "notes"
                          ? "border-[#0056D2] text-[#0056D2]"
                          : "border-transparent text-[#5E5E5E] hover:text-[#1F1F1F]"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>My Notes ({savedNotes.length})</span>
                    </button>

                    <button
                      onClick={() => setActiveStageTab("discussion")}
                      className={`pb-2 border-b-2 whitespace-nowrap transition flex items-center space-x-1.5 ${
                        activeStageTab === "discussion"
                          ? "border-[#0056D2] text-[#0056D2]"
                          : "border-transparent text-[#5E5E5E] hover:text-[#1F1F1F]"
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
                        <div className="prose prose-slate max-w-none text-sm text-[#1F1F1F] leading-relaxed p-6 bg-[#F5F7FA] rounded-lg border border-[#E1E6EB]">
                          {activeLesson.contentMarkdown}
                        </div>
                      ) : (
                        <div className="p-6 bg-[#F5F7FA] rounded-lg border border-[#E1E6EB] space-y-3">
                          <h4 className="font-bold text-sm text-[#1F1F1F]">
                            Key Theoretical Derivations &amp; Formulas:
                          </h4>
                          <div className="p-3 bg-white rounded border border-[#E1E6EB] font-mono text-xs text-[#1F1F1F] space-y-1">
                            <p className="text-[#0056D2] font-bold">Rotational Dynamics Formulation:</p>
                            <p>K_total = ½ M v_cm² + ½ I_cm ω²</p>
                            <p className="text-emerald-700 font-bold">
                              For Solid Sphere: I_cm = ⅖ M R² ⇒ K_total = ⁷⁄₁₀ M v²
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Kota-Style Colored Blackboard Notes Card */}
                      <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-900">
                            <Flame className="w-4 h-4 text-amber-600" />
                            <span>Kota Classroom Handwritten Digital Notes</span>
                          </div>
                          <p className="text-xs text-amber-800">
                            Complete color-coded blackboard summary with all solved class examples &amp; shortcuts.
                          </p>
                        </div>
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            alert("Downloading high-resolution handwritten Kota class notes PDF.");
                          }}
                          className="inline-flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-md shadow-sm transition shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Notes (PDF)</span>
                        </a>
                      </div>

                      {/* Downloadable Materials */}
                      {activeLesson.materials && activeLesson.materials.length > 0 && (
                        <div className="space-y-2 pt-2">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-[#5E5E5E]">
                            Official Readings &amp; Syllabus Handouts
                          </h5>
                          {activeLesson.materials.map((m) => (
                            <div
                              key={m.id}
                              className="flex items-center justify-between p-3.5 bg-white border border-[#E1E6EB] rounded-md shadow-sm text-xs"
                            >
                              <div className="flex items-center space-x-2.5 truncate pr-3">
                                <FileText className="w-4 h-4 text-red-600 shrink-0" />
                                <span className="font-bold text-[#1F1F1F] truncate">{m.fileName}</span>
                                <span className="text-slate-400 text-[11px]">
                                  ({(m.fileSizeBytes / 1024 / 1024).toFixed(1)} MB)
                                </span>
                              </div>
                              <a
                                href={m.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center space-x-1 text-[#0056D2] hover:underline font-bold shrink-0"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download PDF</span>
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: Physics Wallah DPP (Daily Practice Problems) Arena */}
                  {activeStageTab === "dpp" && (
                    <div className="space-y-5">
                      <div className="p-4 bg-[#EBF3FF] border border-[#0056D2]/30 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#0056D2] bg-white px-2 py-0.5 rounded shadow-xs">
                              PW Signature DPP
                            </span>
                            <span className="text-xs font-bold text-[#1F1F1F]">
                              Daily Practice Problem Set #{activeIndex + 1}
                            </span>
                          </div>
                          <p className="text-xs text-[#5E5E5E]">
                            Solve 3 curated high-yield competitive problems immediately after lecture to lock in concept mastery.
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              alert("Downloading Daily Practice Problem Sheet (PDF)");
                            }}
                            className="inline-flex items-center space-x-1 bg-white hover:bg-slate-50 text-[#0056D2] font-bold text-xs px-3.5 py-2 rounded-md border border-[#0056D2]/40 shadow-xs transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>DPP Sheet</span>
                          </a>
                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              alert("Downloading Faculty Video Solution Handout (PDF)");
                            }}
                            className="inline-flex items-center space-x-1 bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs px-3.5 py-2 rounded-md shadow-xs transition"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Solution PDF</span>
                          </a>
                        </div>
                      </div>

                      {/* DPP Interactive Problem Set */}
                      <div className="space-y-4">
                        {DEFAULT_DPP_QUESTIONS.map((q, idx) => {
                          const selectedOption = dppSelectedAnswers[q.id];
                          const isAnswered = selectedOption !== undefined;
                          const isCorrect = isAnswered && selectedOption === q.correctIndex;

                          return (
                            <div
                              key={q.id}
                              className="p-5 rounded-lg border border-[#E1E6EB] bg-white shadow-sm space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <span className="font-bold text-xs text-[#0056D2]">
                                  Problem {idx + 1} of {DEFAULT_DPP_QUESTIONS.length}
                                </span>
                                {dppSubmitted && (
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                      isCorrect
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-red-100 text-red-800"
                                    }`}
                                  >
                                    {isCorrect ? "Correct (+4)" : "Incorrect (-1)"}
                                  </span>
                                )}
                              </div>

                              <p className="text-sm font-semibold text-[#1F1F1F]">
                                {q.question}
                              </p>

                              <div className="space-y-2 pt-1">
                                {q.options.map((opt, optIdx) => {
                                  let optionClass =
                                    "p-3 rounded-md border text-xs text-left w-full transition flex items-center justify-between ";

                                  if (dppSubmitted) {
                                    if (optIdx === q.correctIndex) {
                                      optionClass +=
                                        "bg-emerald-50 border-emerald-400 text-emerald-900 font-bold";
                                    } else if (
                                      selectedOption === optIdx &&
                                      selectedOption !== q.correctIndex
                                    ) {
                                      optionClass +=
                                        "bg-red-50 border-red-400 text-red-900";
                                    } else {
                                      optionClass +=
                                        "bg-white border-[#E1E6EB] text-slate-500 opacity-60";
                                    }
                                  } else {
                                    if (selectedOption === optIdx) {
                                      optionClass +=
                                        "bg-[#EBF3FF] border-[#0056D2] text-[#0056D2] font-bold shadow-xs";
                                    } else {
                                      optionClass +=
                                        "bg-white border-[#E1E6EB] text-[#1F1F1F] hover:bg-[#F5F7FA]";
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
                                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {dppSubmitted && (
                                <div className="p-3 bg-[#F5F7FA] border border-[#E1E6EB] rounded-md text-xs space-y-1">
                                  <span className="font-bold text-[#0056D2] block">
                                    Detailed Faculty Derivation:
                                  </span>
                                  <p className="text-[#1F1F1F]">{q.explanation}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Submit DPP / Score Bar */}
                        <div className="p-4 bg-white border border-[#E1E6EB] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                          {dppSubmitted ? (
                            <div className="flex items-center space-x-3">
                              <span className="text-xs text-[#5E5E5E]">
                                Score:{" "}
                                <strong className="text-emerald-700 text-base">
                                  {dppScore} / {DEFAULT_DPP_QUESTIONS.length}
                                </strong>
                              </span>
                              <span className="text-xs font-bold text-[#0056D2] bg-[#EBF3FF] px-2.5 py-1 rounded">
                                {dppScore === DEFAULT_DPP_QUESTIONS.length
                                  ? "100% Concept Mastery 🔥"
                                  : "Review Derivations Above"}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-[#5E5E5E]">
                              {Object.keys(dppSelectedAnswers).length} of{" "}
                              {DEFAULT_DPP_QUESTIONS.length} questions attempted
                            </span>
                          )}

                          <div className="flex items-center gap-2">
                            {dppSubmitted ? (
                              <button
                                onClick={() => {
                                  setDppSubmitted(false);
                                  setDppSelectedAnswers({});
                                }}
                                className="px-4 py-2 bg-white border border-[#E1E6EB] hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-md transition"
                              >
                                Retake DPP
                              </button>
                            ) : (
                              <button
                                onClick={() => setDppSubmitted(true)}
                                disabled={Object.keys(dppSelectedAnswers).length === 0}
                                className="px-5 py-2 bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs rounded-md shadow-sm transition disabled:opacity-40"
                              >
                                Submit DPP Answers
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: PW 24/7 Doubt Resolution Engine (Saarthi) */}
                  {activeStageTab === "doubts" && (
                    <div className="space-y-4">
                      {/* Doubt Submission Form */}
                      <div className="p-5 rounded-lg border border-[#E1E6EB] bg-[#F5F7FA] space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-xs uppercase tracking-wider text-[#1F1F1F] flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4 text-purple-600" />
                            <span>Ask a Doubt to Faculty &amp; TAs</span>
                          </h4>
                          <span className="text-[10px] text-purple-700 bg-purple-100 font-bold px-2 py-0.5 rounded">
                            24/7 Dedicated Cell
                          </span>
                        </div>

                        <form onSubmit={handlePostDoubt} className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-bold text-[#5E5E5E] block mb-1">
                                Doubt Category
                              </label>
                              <select
                                value={newDoubtCategory}
                                onChange={(e) => setNewDoubtCategory(e.target.value)}
                                className="w-full text-xs px-3 py-2 rounded-md border border-[#E1E6EB] bg-white focus:outline-none focus:border-[#0056D2]"
                              >
                                <option value="Conceptual">Conceptual Doubt</option>
                                <option value="Derivation">Formula Derivation</option>
                                <option value="Calculation">Calculation Mistake</option>
                                <option value="Exam Shortcut">Exam Shortcut Trick</option>
                              </select>
                            </div>

                            <div>
                              <label className="text-[11px] font-bold text-[#5E5E5E] block mb-1">
                                Video Timestamp / Topic
                              </label>
                              <input
                                type="text"
                                value={doubtTimestamp}
                                onChange={(e) => setDoubtTimestamp(e.target.value)}
                                placeholder="e.g. @ 14:22 in Lecture"
                                className="w-full text-xs px-3 py-2 rounded-md border border-[#E1E6EB] bg-white focus:outline-none focus:border-[#0056D2]"
                              />
                            </div>
                          </div>

                          <textarea
                            rows={3}
                            value={newDoubtQuestion}
                            onChange={(e) => setNewDoubtQuestion(e.target.value)}
                            placeholder="Type your question or where you got stuck in this derivation..."
                            className="w-full text-xs p-3 rounded-md border border-[#E1E6EB] bg-white focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2]"
                          />

                          <div className="flex justify-end">
                            <button
                              type="submit"
                              disabled={!newDoubtQuestion.trim()}
                              className="px-4 py-2 rounded-md bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs transition shadow-sm disabled:opacity-40"
                            >
                              Submit Doubt to Faculty
                            </button>
                          </div>
                        </form>
                      </div>

                      {/* Filterable Doubt Stream */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-[#5E5E5E]">
                          <span>Active Doubts in this Lecture ({doubts.length})</span>
                          <span className="text-[#0056D2]">Verified Answers</span>
                        </div>

                        {doubts.map((d) => (
                          <div
                            key={d.id}
                            className="p-4 rounded-lg border border-[#E1E6EB] bg-white shadow-xs space-y-3"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-[#1F1F1F]">{d.user}</span>
                                <span className="text-[10px] text-[#5E5E5E] font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                                  {d.timestamp}
                                </span>
                              </div>
                              <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                                {d.category}
                              </span>
                            </div>

                            <p className="text-xs font-semibold text-[#1F1F1F]">
                              {d.question}
                            </p>

                            {/* Faculty Answer Box */}
                            {d.facultyAnswer ? (
                              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-md space-y-2">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-2">
                                    <GraduationCap className="w-4 h-4 text-emerald-700" />
                                    <span className="text-xs font-bold text-emerald-900">
                                      {d.facultyAnswer.facultyName}
                                    </span>
                                    <span className="text-[10px] text-emerald-700 font-medium">
                                      ({d.facultyAnswer.credentials})
                                    </span>
                                  </div>
                                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded">
                                    RESOLVED BY FACULTY
                                  </span>
                                </div>
                                <p className="text-xs text-emerald-950 leading-relaxed">
                                  {d.facultyAnswer.answer}
                                </p>
                              </div>
                            ) : (
                              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-md text-[11px] text-amber-800 flex items-center justify-between">
                                <span>Submitted to Faculty Queue • Estimated resolution in 15 mins</span>
                                <span className="font-bold">Pending Review</span>
                              </div>
                            )}

                            <div className="flex items-center space-x-3 pt-1 text-xs text-[#5E5E5E]">
                              <button
                                onClick={() => {
                                  setDoubts(
                                    doubts.map((item) =>
                                      item.id === d.id
                                        ? { ...item, upvotes: item.upvotes + 1 }
                                        : item
                                    )
                                  );
                                }}
                                className="inline-flex items-center space-x-1 hover:text-[#0056D2] font-semibold transition"
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                                <span>Helpful ({d.upvotes})</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: Coursera-Style Notes Taker */}
                  {activeStageTab === "notes" && (
                    <div className="space-y-3">
                      <form onSubmit={handleSaveNote} className="flex gap-2">
                        <input
                          type="text"
                          value={newNoteInput}
                          onChange={(e) => setNewNoteInput(e.target.value)}
                          placeholder="Save an inline note at this point in the lesson..."
                          className="flex-1 px-3.5 py-2 text-xs rounded-md border border-[#E1E6EB] focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2]"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-md bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs transition"
                        >
                          Save Note
                        </button>
                      </form>

                      <div className="space-y-2">
                        {savedNotes.map((note) => (
                          <div
                            key={note.id}
                            className="p-3 bg-[#F5F7FA] border border-[#E1E6EB] rounded-md text-xs space-y-1"
                          >
                            <span className="text-[10px] font-bold text-[#0056D2] uppercase">
                              {note.timestamp}
                            </span>
                            <p className="text-[#1F1F1F]">{note.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: Coursera Discussion Forum */}
                  {activeStageTab === "discussion" && (
                    <div className="space-y-3">
                      <form onSubmit={handlePostComment} className="flex gap-2">
                        <input
                          type="text"
                          value={newCommentInput}
                          onChange={(e) => setNewCommentInput(e.target.value)}
                          placeholder="Discuss this lesson with course peers & TAs..."
                          className="flex-1 px-3.5 py-2 text-xs rounded-md border border-[#E1E6EB] focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2]"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-md bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs transition"
                        >
                          Post
                        </button>
                      </form>

                      <div className="space-y-2">
                        {discussionComments.map((com) => (
                          <div
                            key={com.id}
                            className="p-3 bg-[#F5F7FA] border border-[#E1E6EB] rounded-md text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between text-[11px] text-[#5E5E5E]">
                              <span className="font-bold text-[#1F1F1F]">{com.user}</span>
                              <span>{com.time}</span>
                            </div>
                            <p className="text-[#1F1F1F]">{com.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-[#5E5E5E]">
                <p>No lesson selected or course is empty.</p>
              </div>
            )}
          </div>

          {/* Coursera-Style Bottom Action Bar */}
          <footer className="bg-white border-t border-[#E1E6EB] px-6 py-3.5 flex items-center justify-between sticky bottom-0 z-20 shadow-sm">
            <button
              onClick={handlePrevious}
              disabled={activeIndex <= 0}
              className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-md border border-[#E1E6EB] text-[#1F1F1F] hover:bg-[#F5F7FA] disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Item</span>
            </button>

            <button
              onClick={handleToggleComplete}
              disabled={updatingComplete || !activeLessonId}
              className={`inline-flex items-center space-x-2 px-5 py-2 text-xs font-bold rounded-md transition shadow-sm ${
                isCompleted
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200"
                  : "bg-[#0056D2] text-white hover:bg-[#00419E]"
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 ${
                  isCompleted ? "text-emerald-600" : "text-white"
                }`}
              />
              <span>{isCompleted ? "Completed" : "Mark as Completed"}</span>
            </button>

            <button
              onClick={handleNext}
              disabled={activeIndex >= allLessons.length - 1}
              className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold rounded-md bg-[#0056D2] text-white hover:bg-[#00419E] disabled:opacity-40 transition"
            >
              <span>Next Item</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </footer>
        </main>
      </div>
    </div>
  );
}
