/**
 * @module src/components/player/CoursePlayerWorkspace.tsx
 * @description Coursera Course Room & Player with Week-by-Week syllabus, video player,
 * inline notes taker, discussion forums, and bottom navigation bar.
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
  BookmarkPlus,
  MessageSquare,
  Send,
  Radio,
  BookOpen,
  GraduationCap,
  Layers,
  StickyNote,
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
  const [activeStageTab, setActiveStageTab] = useState<"content" | "notes" | "discussion">("content");

  // Inline Coursera-style Saved Notes state
  const [savedNotes, setSavedNotes] = useState<Array<{ id: string; text: string; timestamp: string }>>([
    {
      id: "n1",
      text: "Theorem: Parallel axis theorem I = I_cm + M*d^2 requires displacement normal to the centroidal axis.",
      timestamp: "12:44 in Lecture",
    },
  ]);
  const [newNoteInput, setNewNoteInput] = useState("");

  // Course Discussions state
  const [discussionComments, setDiscussionComments] = useState<Array<{ id: string; user: string; text: string; time: string }>>([
    {
      id: "c1",
      user: "Priya S. • IIT JEE Aspirant",
      text: "How do we verify if a cylinder undergoes pure rolling vs slipping on a 30-degree incline?",
      time: "2 hours ago",
    },
    {
      id: "c2",
      user: "Er. Alok Sir • Faculty Lead",
      text: "Check if acceleration a_cm = alpha * R. If required static friction exceeds mu_s * N, slipping begins!",
      time: "1 hour ago",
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
      },
    ]);
    setNewCommentInput("");
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] overflow-hidden bg-white text-[#1F1F1F]">
      {/* Coursera Course Room Top Navigation Strip */}
      <header className="bg-white border-b border-[#E1E6EB] px-4 sm:px-6 h-14 flex items-center justify-between shrink-0 shadow-sm z-20">
        <div className="flex items-center space-x-4 min-w-0 pr-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition shrink-0"
            title="Toggle Course Navigation"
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

        {/* Top Progress & Completion Indicator */}
        <div className="flex items-center space-x-4 shrink-0">
          <div className="hidden md:flex items-center space-x-2 text-xs text-[#5E5E5E]">
            <span>Progress:</span>
            <div className="w-24 h-1.5 bg-[#E1E6EB] rounded-full overflow-hidden">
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
            <CheckCircle2 className={`w-3.5 h-3.5 ${isCompleted ? "text-emerald-600" : "text-white"}`} />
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
          <div className="p-4 border-b border-[#E1E6EB] bg-white">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#5E5E5E] mb-1">
              Course Material
            </h2>
            <div className="text-sm font-bold text-[#1F1F1F] leading-tight">
              {course.modules.length} Weeks Syllabus
            </div>
          </div>

          {/* Scrollable Module / Week List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#E1E6EB]">
            {course.modules.map((mod, modIdx) => (
              <div key={mod.id} className="p-3 bg-white">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5E5E5E] mb-2 flex items-center justify-between">
                  <span>Week {modIdx + 1}: {mod.title}</span>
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
                          {lesson.type === "VIDEO" ? "Video" : lesson.type === "TEAMS_SESSION" ? "Live" : "Reading"}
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
                    Complete at least {course.requiredCompletionPct}% of syllabus to unlock (current: {progressPct}%)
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

                {/* Adaptive Content Types */}
                {activeLesson.type === "VIDEO" && (
                  <div className="space-y-4">
                    {/* Coursera Video Container */}
                    <div className="aspect-video bg-black rounded-lg overflow-hidden shadow-md flex items-center justify-center relative">
                      {activeLesson.streamVideoUid ? (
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

                {/* Reading / Notes Section */}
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
                        <p className="text-emerald-700 font-bold">For Solid Sphere: I_cm = ⅖ M R² ⇒ K_total = ⁷⁄₁₀ M v²</p>
                      </div>
                    </div>
                  )}

                  {/* Downloadable Materials */}
                  {activeLesson.materials && activeLesson.materials.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-[#5E5E5E]">
                        Downloadable Handouts &amp; Readings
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

                {/* Coursera-Style Sub-Tabs: Notes & Discussion */}
                <div className="pt-6 border-t border-[#E1E6EB] space-y-4">
                  <div className="flex space-x-4 border-b border-[#E1E6EB] pb-2 text-xs font-bold">
                    <button
                      onClick={() => setActiveStageTab("notes")}
                      className={`pb-2 border-b-2 transition ${
                        activeStageTab === "notes"
                          ? "border-[#0056D2] text-[#0056D2]"
                          : "border-transparent text-[#5E5E5E] hover:text-[#1F1F1F]"
                      }`}
                    >
                      My Notes ({savedNotes.length})
                    </button>
                    <button
                      onClick={() => setActiveStageTab("discussion")}
                      className={`pb-2 border-b-2 transition ${
                        activeStageTab === "discussion"
                          ? "border-[#0056D2] text-[#0056D2]"
                          : "border-transparent text-[#5E5E5E] hover:text-[#1F1F1F]"
                      }`}
                    >
                      Discussion Forums ({discussionComments.length})
                    </button>
                  </div>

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
              <CheckCircle2 className={`w-4 h-4 ${isCompleted ? "text-emerald-600" : "text-white"}`} />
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
