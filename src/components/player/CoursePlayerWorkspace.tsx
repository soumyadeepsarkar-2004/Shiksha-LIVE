/**
 * @module src/components/player/CoursePlayerWorkspace.tsx
 * @description Coursera + Physics Wallah high-fidelity Student Course Player matching Stitch Screen 1.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Circle,
  Video,
  Users,
  FileText,
  ExternalLink,
  Award,
  Download,
  Menu,
  X,
  Lock,
  ArrowRight,
  Clock,
  Sparkles,
  Play,
  Volume2,
  Maximize2,
  Check,
  HelpCircle,
  Lightbulb,
  BookmarkCheck,
  Send,
  MessageSquare,
  ShieldCheck,
  Radio,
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
  const [activeTab, setActiveTab] = useState<"notes" | "doubts" | "announcements">("notes");
  const [doubts, setDoubts] = useState<Array<{ id: string; author: string; text: string; time: string; answer?: string }>>([
    {
      id: "d1",
      author: "Priya S.",
      text: "Sir, in the IAOR method, does static friction torque equal zero only about the ground contact point?",
      time: "8 mins ago",
      answer: "Yes, exactly Priya! Because the lever arm r for friction is zero relative to the instantaneous contact axis.",
    },
    {
      id: "d2",
      author: "Rahul M.",
      text: "Can perpendicular axis theorem be applied to a solid cylinder?",
      time: "14 mins ago",
      answer: "No, strictly planar lamina only! For 3D cylinders use parallel axis theorem.",
    },
  ]);
  const [newDoubtText, setNewDoubtText] = useState("");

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

  const handlePostDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoubtText.trim()) return;
    setDoubts([
      ...doubts,
      {
        id: `d-${Date.now()}`,
        author: "You",
        text: newDoubtText.trim(),
        time: "Just now",
        answer: "Faculty TA will answer shortly during the live stream.",
      },
    ]);
    setNewDoubtText("");
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] overflow-hidden bg-[#F8F9FF]">
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-[#070235] text-white px-4 py-2.5 flex items-center justify-between border-b border-indigo-950">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400"
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>{sidebarOpen ? "Close Syllabus" : "View Syllabus"}</span>
        </button>
        <span className="text-xs font-bold truncate max-w-[180px]">{course.title}</span>
        <span className="text-xs font-bold text-amber-400">{progressPct}%</span>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* 1. LEFT SYLLABUS DOCKED SIDEBAR (320px) matching Stitch Screen 1 */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          } fixed md:static inset-y-16 md:inset-auto z-30 w-[320px] min-w-[320px] max-w-[320px] bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-300 shadow-[2px_0_12px_rgba(30,27,75,0.03)]`}
        >
          {/* Top Meta & Progress */}
          <div className="p-4 bg-white border-b border-slate-100 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1E1B4B] text-white text-[11px] font-extrabold uppercase tracking-wider">
                {course.batchTag}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-[#4B41E1]" />
                <span>Cohort Live</span>
              </span>
            </div>

            <div>
              <h2 className="font-headline font-bold text-base text-[#070235] leading-tight tracking-tight">
                {course.title}
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Structured Syllabus & Live Classroom Hub
              </p>
            </div>

            {/* Dual Accented Progress Section */}
            <div className="p-3 rounded-2xl bg-[#F8F9FF] border border-slate-200/60 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#070235]">Curriculum Progress</span>
                <span className="text-[#4B41E1]">{progressPct}% Completed</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden flex">
                <div
                  className="h-full bg-[#4B41E1] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {completedIds.size} of {allLessons.length} Items Finished
                </span>
                <span className="text-amber-700 font-bold">
                  {allLessons.length - completedIds.size} Pending
                </span>
              </div>
            </div>
          </div>

          {/* Scrollable Curriculum Accordion Area */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 divide-y divide-slate-100">
            {course.modules.map((mod, modIdx) => (
              <div key={mod.id} className="pt-2">
                <div className="flex items-center justify-between py-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <span>
                    Module {modIdx + 1}: {mod.title}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {mod.lessons.length} Items
                  </span>
                </div>

                <div className="space-y-1 mt-1">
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
                            ? "bg-[#1E1B4B] text-white font-bold shadow-sm"
                            : isDone
                            ? "bg-slate-50 text-slate-700 hover:bg-slate-100 font-medium"
                            : "text-slate-700 hover:bg-slate-50 font-medium"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                          {isDone ? (
                            <CheckCircle className={`w-4 h-4 shrink-0 ${isActive ? "text-amber-300" : "text-emerald-600"}`} />
                          ) : (
                            <Circle className={`w-4 h-4 shrink-0 ${isActive ? "text-white/60" : "text-slate-300"}`} />
                          )}
                          <span className="truncate">{lesson.title}</span>
                        </div>

                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide shrink-0 ${
                            isActive
                              ? "bg-white/20 text-white"
                              : lesson.type === "TEAMS_SESSION"
                              ? "bg-indigo-100 text-[#4B41E1]"
                              : lesson.type === "VIDEO"
                              ? "bg-teal-100 text-teal-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {lesson.type === "TEAMS_SESSION"
                            ? "Teams"
                            : lesson.type === "VIDEO"
                            ? "Video"
                            : "PDF"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Sticky Action in Sidebar: Final Assessment */}
          <div className="p-3.5 bg-white border-t border-slate-200">
            {course.quiz ? (
              isQuizUnlocked ? (
                <Link
                  href={`/learn/${course.id}/test`}
                  className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-headline font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <Award className="w-4 h-4" />
                  <span>Take Final Assessment</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <div className="p-3 rounded-xl bg-[#F8F9FF] border border-slate-200 text-center space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Final Exam Locked</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    Requires {course.requiredCompletionPct}% completion (current: {progressPct}%)
                  </p>
                </div>
              )
            ) : null}
          </div>
        </aside>

        {/* 2. MAIN LEARNING STAGE AREA */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {/* Pinned Microsoft Teams Masterclass Banner */}
          {course.teamsSchedule && course.teamsSchedule.isActive && (
            <div className="relative overflow-hidden bg-gradient-to-r from-[#070235] via-[#1E1B4B] to-indigo-950 text-white p-5 border-b border-indigo-900 shadow-md">
              <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-extrabold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                      LIVE NOW
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-200">
                      <Radio className="w-3.5 h-3.5 text-[#4B41E1]" />
                      <span>LIVE ON MICROSOFT TEAMS</span>
                    </span>
                    <span className="text-[11px] text-amber-300 font-bold">
                      • 3,842 Students Attending
                    </span>
                  </div>

                  <h1 className="font-headline font-bold text-lg sm:text-xl text-white">
                    {course.teamsSchedule.sessionTitle}
                  </h1>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                    <span>Er. Alok Sir • Ex-IIT Delhi</span>
                    <span>•</span>
                    <span>Live step-by-step problem dissection & doubts chat</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href={course.teamsSchedule.teamsMeetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4B41E1] hover:bg-indigo-600 text-white font-bold text-xs shadow-md transition"
                  >
                    <Video className="w-4 h-4" />
                    <span>Join Class on Teams</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Central Workspace & Interactive Canvas */}
          <div className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
            {activeLesson ? (
              <div className="space-y-6">
                {/* Active Lesson Header Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Lesson {activeIndex + 1} of {allLessons.length}
                    </span>
                    <h1 className="font-headline font-extrabold text-xl sm:text-2xl text-[#070235]">
                      {activeLesson.title}
                    </h1>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleToggleComplete}
                      disabled={updatingComplete}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                        isCompleted
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200"
                          : "bg-[#070235] text-white hover:bg-[#1E1B4B]"
                      }`}
                    >
                      <CheckCircle className={`w-4 h-4 ${isCompleted ? "text-emerald-600" : "text-white"}`} />
                      <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
                    </button>
                  </div>
                </div>

                {/* Main Interactive Stage Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  {/* Left Column (8 Cols): Video / Blackboard Presentation Canvas */}
                  <div className="xl:col-span-8 space-y-6">
                    {/* Presentation Slate / Video Container */}
                    <div className="relative aspect-video rounded-3xl bg-slate-950 overflow-hidden shadow-lg border border-slate-900 flex flex-col justify-between text-white group">
                      {activeLesson.type === "VIDEO" && activeLesson.streamVideoUid ? (
                        <iframe
                          src={`https://iframe.videodelivery.net/${activeLesson.streamVideoUid}`}
                          className="w-full h-full border-0"
                          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                          allowFullScreen
                        />
                      ) : (
                        /* Mathematical Blackboard Slide Mockup from Stitch Screen 1 */
                        <div className="relative w-full h-full p-6 flex flex-col justify-between bg-gradient-to-tr from-[#070235] via-[#1E1B4B] to-slate-900">
                          <div className="space-y-3 z-10 max-w-xl">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-white/10 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                              <Lightbulb className="w-3 h-3 text-amber-400" />
                              <span>Live Lecture Blackboard Slide #14</span>
                            </span>

                            <h3 className="font-headline font-bold text-base sm:text-lg text-white">
                              Rotational Dynamics: Kinetic Energy of Rolling Rigid Body
                            </h3>

                            <div className="p-3.5 rounded-2xl bg-black/50 backdrop-blur-md font-mono text-xs text-slate-100 space-y-1.5 border border-white/10">
                              <div className="text-amber-400 font-bold">Total Kinetic Energy:</div>
                              <div className="pl-2">K_total = K_trans + K_rot = ½ M v_cm² + ½ I_cm ω²</div>
                              <div className="pl-2 text-indigo-300">For Solid Sphere: I_cm = ⅖ M R² &amp; v_cm = ω R</div>
                              <div className="pl-2 font-bold text-emerald-400">⇒ K_total = ½ M v² + ½ (⅖ M R²)(v/R)² = ⁷⁄₁₀ M v_cm²</div>
                            </div>
                          </div>

                          {/* Inset Camera of Er. Alok Sir */}
                          <div className="absolute bottom-14 right-4 w-36 sm:w-44 aspect-video rounded-2xl overflow-hidden shadow-2xl z-20 border-2 border-indigo-400 bg-slate-800 flex items-center justify-center">
                            <div className="text-center p-2">
                              <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs mx-auto mb-1">
                                AS
                              </span>
                              <span className="text-[10px] font-bold text-white block">Er. Alok Sir</span>
                              <span className="text-[9px] text-amber-300">Physics Cell</span>
                            </div>
                          </div>

                          {/* Controls Overlay Bar */}
                          <div className="relative z-10 w-full pt-2 flex items-center justify-between text-xs text-white/90 border-t border-white/10">
                            <div className="flex items-center gap-3">
                              <button className="hover:text-amber-300 transition">
                                <Play className="w-4 h-4 fill-white" />
                              </button>
                              <button className="hover:text-amber-300 transition">
                                <Volume2 className="w-4 h-4" />
                              </button>
                              <span className="font-mono text-[11px] text-slate-300">12:44 / LIVE</span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                                1080p 60fps
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setActiveTab("doubts")}
                                className="px-2.5 py-1 rounded bg-[#4B41E1] text-white text-[11px] font-bold hover:bg-indigo-600 transition"
                              >
                                {doubts.length} Doubts Live
                              </button>
                              <Maximize2 className="w-4 h-4 cursor-pointer hover:text-amber-300" />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Interactive Session Tabs: Notes, Doubts, Announcements */}
                    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <button
                          onClick={() => setActiveTab("notes")}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                            activeTab === "notes"
                              ? "bg-[#070235] text-white shadow-sm"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <BookmarkCheck className="w-3.5 h-3.5" />
                          <span>Session Notes & Derivations</span>
                        </button>
                        <button
                          onClick={() => setActiveTab("doubts")}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                            activeTab === "doubts"
                              ? "bg-[#070235] text-white shadow-sm"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Classroom Doubts ({doubts.length})</span>
                        </button>
                      </div>

                      {activeTab === "notes" && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/80 space-y-1">
                              <span className="text-[10px] font-bold uppercase text-[#4B41E1] tracking-wider">
                                Theorem 1
                              </span>
                              <h4 className="font-headline font-bold text-sm text-[#070235]">
                                Perpendicular Axis Theorem
                              </h4>
                              <p className="text-xs text-slate-500">
                                Strictly applicable to planar laminas (2D objects) in the XY plane:
                              </p>
                              <code className="block p-2 rounded-xl bg-white border border-slate-200 font-mono font-bold text-xs text-[#070235] mt-1">
                                I_z = I_x + I_y
                              </code>
                            </div>

                            <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-200/80 space-y-1">
                              <span className="text-[10px] font-bold uppercase text-amber-700 tracking-wider">
                                Theorem 2
                              </span>
                              <h4 className="font-headline font-bold text-sm text-[#070235]">
                                Parallel Axis Theorem
                              </h4>
                              <p className="text-xs text-slate-500">
                                Applicable to any rigid body of mass M, with normal displacement d:
                              </p>
                              <code className="block p-2 rounded-xl bg-white border border-slate-200 font-mono font-bold text-xs text-[#070235] mt-1">
                                I_axis = I_cm + M × d²
                              </code>
                            </div>
                          </div>

                          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-3">
                            <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                            <div className="text-xs text-slate-700 leading-relaxed">
                              <strong className="text-amber-900 block font-headline font-bold mb-0.5">
                                Exam Speed Hack: Instantaneous Axis of Rotation (IAOR) Method
                              </strong>
                              For pure rolling on an inclined plane, calculate torque directly about the instantaneous ground contact point. Friction torque equals zero about that point, eliminating standard static friction simultaneous equations in one step!
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === "doubts" && (
                        <div className="space-y-4">
                          <form onSubmit={handlePostDoubt} className="flex gap-2">
                            <input
                              type="text"
                              value={newDoubtText}
                              onChange={(e) => setNewDoubtText(e.target.value)}
                              placeholder="Ask a question to Er. Alok Sir or the TA team..."
                              className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#4B41E1]"
                            />
                            <button
                              type="submit"
                              className="px-4 py-2 rounded-xl bg-[#4B41E1] hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 transition"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Ask</span>
                            </button>
                          </form>

                          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                            {doubts.map((d) => (
                              <div key={d.id} className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-slate-200/70 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-bold text-slate-900">{d.author}</span>
                                  <span className="text-[11px] text-slate-400">{d.time}</span>
                                </div>
                                <p className="text-xs text-slate-700">{d.text}</p>
                                {d.answer && (
                                  <div className="p-2.5 rounded-xl bg-white border border-indigo-100 text-[11px] text-[#070235] space-y-0.5">
                                    <span className="font-bold text-[#4B41E1] block">Faculty Reply:</span>
                                    <span>{d.answer}</span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column (4 Cols): Session Collateral & Handouts */}
                  <div className="xl:col-span-4 space-y-4">
                    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-[#4B41E1]" />
                          <h3 className="font-headline font-bold text-sm text-[#070235]">
                            Session Collateral & Notes
                          </h3>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          Verified PDFs
                        </span>
                      </div>

                      <div className="space-y-3">
                        <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-slate-200/70 space-y-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <h5 className="font-bold text-xs text-[#070235] truncate">
                                Lecture_Notes_Rotational.pdf
                              </h5>
                              <span className="text-[10px] text-slate-400">1.8 MB • Board Handwriting Inks</span>
                            </div>
                          </div>

                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              alert("Downloading Lecture Handwritten PDF notes.");
                            }}
                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#4B41E1] hover:bg-indigo-700 text-white text-xs font-bold transition shadow-sm"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download Notes PDF</span>
                          </a>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-slate-200/70 space-y-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <h5 className="font-bold text-xs text-[#070235] truncate">
                                DPP_04_Practice_Numerical.pdf
                              </h5>
                              <span className="text-[10px] text-slate-400">840 KB • Daily Practice Problems</span>
                            </div>
                          </div>

                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              alert("Downloading Daily Practice Problems (DPP) PDF.");
                            }}
                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download DPP Exercise</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">
                <p>No lesson selected or course is empty.</p>
              </div>
            )}
          </div>

          {/* Bottom Fixed Navigation Action Bar */}
          <footer className="bg-white border-t border-slate-200 px-6 py-3.5 flex items-center justify-between shadow-sm sticky bottom-0 z-20">
            <button
              onClick={handlePrevious}
              disabled={activeIndex <= 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Lesson</span>
            </button>

            <button
              onClick={handleToggleComplete}
              disabled={updatingComplete || !activeLessonId}
              className={`inline-flex items-center gap-2 px-5 py-2 text-xs font-bold rounded-xl shadow-sm transition ${
                isCompleted
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200"
                  : "bg-[#070235] text-white hover:bg-[#1E1B4B]"
              }`}
            >
              <CheckCircle className={`w-4 h-4 ${isCompleted ? "text-emerald-600" : "text-white"}`} />
              <span>{isCompleted ? "Lesson Completed" : "Mark as Completed"}</span>
            </button>

            <button
              onClick={handleNext}
              disabled={activeIndex >= allLessons.length - 1}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <span>Next Lesson</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </footer>
        </main>
      </div>
    </div>
  );
}
