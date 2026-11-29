/**
 * @module src/components/player/CoursePlayerWorkspace.tsx
 * @description Coursera-style split learning player with collapsible syllabus sidebar,
 * adaptive content stage (Teams, Video, PDF), and automatic progress calculation.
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
  // Flatten all lessons into linear sequence
  const allLessons = course.modules.flatMap((m) => m.lessons);

  // Default active lesson: initialLessonId or first lesson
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

  const activeLesson = allLessons.find((l) => l.id === activeLessonId) || null;
  const activeIndex = allLessons.findIndex((l) => l.id === activeLessonId);

  const isCompleted = activeLessonId ? completedIds.has(activeLessonId) : false;
  const isQuizUnlocked = progressPct >= course.requiredCompletionPct;

  // Toggle completion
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

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] overflow-hidden bg-slate-50">
      {/* Mobile Sidebar Toggle & Course Bar */}
      <div className="md:hidden bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-800">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="inline-flex items-center space-x-2 text-xs font-bold text-amber-400"
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>{sidebarOpen ? "Close Syllabus" : "View Syllabus"}</span>
        </button>
        <span className="text-xs font-bold text-slate-300 truncate max-w-[200px]">
          {course.title}
        </span>
        <span className="text-xs font-bold text-amber-400">{progressPct}%</span>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Syllabus Sidebar (320px) */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          } fixed md:static inset-y-16 md:inset-auto z-30 w-80 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out`}
        >
          {/* Sidebar Header & Progress */}
          <div className="p-4 border-b border-slate-200 bg-slate-50/70">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-950 text-amber-400">
                {course.batchTag}
              </span>
              <span className="text-xs font-bold text-indigo-950">{progressPct}% Complete</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-600 to-amber-500 rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Module & Lesson Navigation List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {course.modules.map((mod, modIdx) => (
              <div key={mod.id} className="py-2">
                <div className="px-4 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Module {modIdx + 1}: {mod.title}
                </div>

                <div className="space-y-0.5">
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
                        className={`w-full px-4 py-2.5 flex items-center justify-between text-left text-xs transition ${
                          isActive
                            ? "bg-indigo-50/80 text-indigo-950 font-bold border-l-4 border-indigo-600"
                            : "text-slate-700 hover:bg-slate-50 font-medium"
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                          {lesson.type === "VIDEO" ? (
                            <Video className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                          ) : lesson.type === "TEAMS_SESSION" ? (
                            <Users className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                          )}
                          <span className="truncate">{lesson.title}</span>
                        </div>

                        {isDone ? (
                          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Final Test Button in Sidebar */}
          {course.quiz && (
            <div className="p-4 border-t border-slate-200 bg-slate-50/90">
              {isQuizUnlocked ? (
                <Link
                  href={`/learn/${course.id}/test`}
                  className="w-full inline-flex items-center justify-center space-x-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs py-3 px-4 rounded-xl shadow transition"
                >
                  <Award className="w-4 h-4" />
                  <span>Take Final Assessment</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              ) : (
                <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl text-center space-y-1">
                  <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Final Exam Locked</span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Complete at least {course.requiredCompletionPct}% of lessons to unlock (current: {progressPct}%)
                  </p>
                </div>
              )}
            </div>
          )}
        </aside>

        {/* Right Adaptive Content Stage */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {/* Pinned Microsoft Teams Live Class Banner */}
          {course.teamsSchedule && course.teamsSchedule.isActive && (
            <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-[#1E1B4B] text-white px-6 py-4 border-b border-indigo-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-inner">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center space-x-1 text-[10px] font-black tracking-wider bg-red-600 text-white px-2 py-0.5 rounded-full animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    <span>LIVE CLASS ON TEAMS</span>
                  </span>
                  <span className="text-xs text-amber-300 font-bold">
                    {course.teamsSchedule.sessionTitle}
                  </span>
                </div>
                {course.teamsSchedule.notes && (
                  <p className="text-xs text-slate-300 max-w-xl">{course.teamsSchedule.notes}</p>
                )}
              </div>

              <a
                href={course.teamsSchedule.teamsMeetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition self-start sm:self-auto"
              >
                <span>Join on Microsoft Teams</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Adaptive Lesson Stage */}
          <div className="flex-1 p-6 max-w-4xl w-full mx-auto space-y-6">
            {activeLesson ? (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    <span>
                      {activeLesson.type === "TEAMS_SESSION"
                        ? "Interactive Live Session"
                        : activeLesson.type === "VIDEO"
                        ? "Video Lecture"
                        : "Study Material & Notes"}
                    </span>
                  </div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                    {activeLesson.title}
                  </h1>
                </div>

                {/* Adaptive Stage Content */}
                {activeLesson.type === "TEAMS_SESSION" && (
                  <div className="bg-indigo-50/70 border-2 border-indigo-200 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                        <Users className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-indigo-950">
                          Scheduled Interactive Live Classroom
                        </h3>
                        <p className="text-xs text-indigo-700">
                          Physics Wallah style high-engagement live class conducted via Microsoft Teams
                        </p>
                      </div>
                    </div>

                    {activeLesson.contentMarkdown && (
                      <div className="text-xs text-slate-700 leading-relaxed bg-white p-4 rounded-xl border border-indigo-100">
                        {activeLesson.contentMarkdown}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a
                        href={activeLesson.teamsJoinUrl || course.teamsSchedule?.teamsMeetingUrl || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition"
                      >
                        <Users className="w-4 h-4" />
                        <span>Launch Microsoft Teams Meeting</span>
                        <ExternalLink className="w-3.5 h-3.5 ml-1" />
                      </a>
                    </div>
                  </div>
                )}

                {activeLesson.type === "VIDEO" && (
                  <div className="space-y-4">
                    <div className="aspect-video bg-slate-950 rounded-2xl overflow-hidden shadow-lg flex items-center justify-center relative">
                      {activeLesson.streamVideoUid ? (
                        <iframe
                          src={`https://iframe.videodelivery.net/${activeLesson.streamVideoUid}`}
                          className="w-full h-full border-0"
                          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                          allowFullScreen
                        />
                      ) : (
                        <div className="text-center p-8 space-y-2">
                          <Video className="w-12 h-12 text-slate-600 mx-auto" />
                          <h4 className="font-bold text-sm text-slate-300">Recorded Lecture Stream</h4>
                          <p className="text-xs text-slate-500 max-w-sm">
                            Cloudflare Stream adaptive player initialized. Video stream UID ready.
                          </p>
                        </div>
                      )}
                    </div>

                    {activeLesson.contentMarkdown && (
                      <div className="bg-white border border-slate-200 rounded-2xl p-5 text-xs text-slate-700 leading-relaxed">
                        {activeLesson.contentMarkdown}
                      </div>
                    )}
                  </div>
                )}

                {activeLesson.type === "STUDY_MATERIAL" && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-slate-900">
                          Handwritten & Typed Study Notes (PDF)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Designed for low-bandwidth mobile reading and rapid offline revision
                        </p>
                      </div>
                    </div>

                    {activeLesson.contentMarkdown && (
                      <div className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                        {activeLesson.contentMarkdown}
                      </div>
                    )}

                    {/* Materials List */}
                    {activeLesson.materials && activeLesson.materials.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Downloadable Handouts
                        </span>
                        {activeLesson.materials.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                          >
                            <div className="flex items-center space-x-2.5 truncate pr-3">
                              <FileText className="w-4 h-4 text-slate-500 flex-shrink-0" />
                              <span className="font-semibold text-slate-800 truncate">{m.fileName}</span>
                              <span className="text-slate-400 text-[11px]">
                                ({(m.fileSizeBytes / 1024 / 1024).toFixed(1)} MB)
                              </span>
                            </div>
                            <a
                              href={m.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-indigo-600 hover:text-indigo-800 font-bold flex-shrink-0"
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
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">
                <p>No lesson selected or course is empty.</p>
              </div>
            )}
          </div>

          {/* Bottom Fixed Action Bar */}
          <footer className="bg-white border-t border-slate-200 px-6 py-3.5 flex items-center justify-between shadow-sm">
            <button
              onClick={handlePrevious}
              disabled={activeIndex <= 0}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={handleToggleComplete}
              disabled={updatingComplete || !activeLessonId}
              className={`inline-flex items-center space-x-2 px-5 py-2 text-xs font-bold rounded-xl shadow-sm transition ${
                isCompleted
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200"
                  : "bg-indigo-950 text-white hover:bg-indigo-900"
              }`}
            >
              <CheckCircle className={`w-4 h-4 ${isCompleted ? "text-emerald-600" : "text-white"}`} />
              <span>{isCompleted ? "Marked as Completed" : "Mark as Completed"}</span>
            </button>

            <button
              onClick={handleNext}
              disabled={activeIndex >= allLessons.length - 1}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </footer>
        </main>
      </div>
    </div>
  );
}
