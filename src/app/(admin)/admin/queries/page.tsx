/**
 * @module src/app/(admin)/admin/queries/page.tsx
 * @description Full-scale Instructor & Faculty Query Desk with search, course/category filters, upvote sorting, multi-line replies, and moderation.
 */
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  MessageSquareText,
  Search,
  Send,
  CheckCircle2,
  Clock,
  Trash2,
  ThumbsUp,
  RefreshCw,
  ExternalLink,
  Sparkles,
} from "lucide-react";

interface QueryItem {
  id: string;
  category: string;
  timestampLabel: string;
  question: string;
  upvotes: number;
  facultyAnswer: string | null;
  facultyName: string | null;
  answeredAt: string | null;
  createdAt: string;
  user: { id: string; fullName: string; email: string };
  course: { id: string; title: string; batchTag: string };
  lessonItem: { id: string; title: string };
}

interface CourseOption {
  id: string;
  title: string;
  batchTag: string;
}

interface SummaryKPIs {
  total: number;
  openCount: number;
  resolvedCount: number;
  resolutionRatePct: number;
}

const QUICK_REPLIES = [
  "Great question! Watch the key derivation again at the timestamp noted and check the attached DPP PDF for worked steps.",
  "Resolved in the live cohort session notes—please refresh your workspace handouts to view the updated formula breakdown.",
  "Please share which step of your numerical calculation diverged so I can walk through it with you directly.",
];

export default function InstructorQueryPanelPage() {
  const [status, setStatus] = useState<"open" | "resolved" | "all">("open");
  const [courseId, setCourseId] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<"newest" | "upvotes">("upvotes");
  const [searchQuery, setSearchQuery] = useState("");
  const [queries, setQueries] = useState<QueryItem[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [summary, setSummary] = useState<SummaryKPIs>({
    total: 0,
    openCount: 0,
    resolvedCount: 0,
    resolutionRatePct: 100,
  });
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadQueries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status, sort });
      if (courseId) params.set("courseId", courseId);
      if (category) params.set("category", category);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());

      const res = await fetch(`/api/admin/doubts?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setQueries(json.data?.doubts || []);
        setCourses(json.data?.courses || []);
        if (json.data?.summary) setSummary(json.data.summary);
      }
    } finally {
      setLoading(false);
    }
  }, [status, courseId, category, sort, searchQuery]);

  useEffect(() => {
    loadQueries();
  }, [loadQueries]);

  const handleSubmitReply = async (id: string) => {
    const answer = (drafts[id] || "").trim();
    if (answer.length < 3) return;

    setBusyId(id);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/doubts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facultyAnswer: answer }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to publish answer");
      }
      setDrafts((prev) => ({ ...prev, [id]: "" }));
      setBanner("Instructor answer saved and student notified immediately.");
      await loadQueries();
    } catch (err: any) {
      setBanner(err.message || "Error saving instructor reply");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteQuery = async (id: string) => {
    if (!confirm("Delete this query permanently? This action is recorded in Audit Logs.")) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/doubts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setBanner("Query removed and logged to Audit Ledger.");
        await loadQueries();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/25 text-sky-300 font-bold text-[11px] uppercase tracking-wider">
            Faculty &amp; Teaching Assistant Desk
          </span>
          <h1 className="font-headline font-extrabold text-2xl sm:text-3xl text-white tracking-tight mt-2">
            Instructor Query Panel
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Triage cohort questions by popularity, reply with structured guidance, and notify scholars in real time.
          </p>
        </div>

        <button
          onClick={loadQueries}
          className="inline-flex items-center gap-2 glass-button px-4 py-2 rounded-xl text-xs font-bold text-slate-200 hover:text-white self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Sync Queries</span>
        </button>
      </div>

      {/* Live Query Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Queries
          </span>
          <div className="text-2xl font-headline font-black text-white">{summary.total}</div>
        </div>
        <div className="glass-card rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Awaiting Faculty
          </span>
          <div className="text-2xl font-headline font-black text-amber-300">{summary.openCount}</div>
        </div>
        <div className="glass-card rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            Resolved
          </span>
          <div className="text-2xl font-headline font-black text-emerald-300">{summary.resolvedCount}</div>
        </div>
        <div className="glass-card rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
            Resolution Rate
          </span>
          <div className="text-2xl font-headline font-black text-sky-300">
            {summary.resolutionRatePct}%
          </div>
        </div>
      </div>

      {banner && (
        <div className="glass-subtle border border-emerald-400/30 text-emerald-200 px-4 py-3 rounded-2xl text-xs font-semibold">
          {banner}
        </div>
      )}

      {/* Search & Multi-Filter Bar */}
      <div className="glass-card rounded-3xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student name, email, question, or lesson..."
              className="w-full pl-9 pr-3 py-2 glass-input rounded-xl text-xs text-white placeholder:text-slate-500"
            />
          </div>

          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="px-3 py-2 glass-input rounded-xl text-xs text-white [&>option]:bg-[#071026]"
          >
            <option value="">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                [{c.batchTag}] {c.title}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 glass-input rounded-xl text-xs text-white [&>option]:bg-[#071026]"
          >
            <option value="">All Categories</option>
            <option value="Conceptual">Conceptual</option>
            <option value="Numerical / DPP">Numerical / DPP</option>
            <option value="Live Doubt">Live Doubt</option>
            <option value="Technical">Technical</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex p-1 rounded-xl glass-subtle border border-white/10 text-xs font-bold">
            {(["open", "resolved", "all"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3 py-1.5 rounded-lg capitalize transition ${
                  status === s ? "bg-sky-500/25 text-sky-200" : "text-slate-400 hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-semibold">Sort:</span>
            <button
              onClick={() => setSort("upvotes")}
              className={`px-3 py-1.5 rounded-xl font-bold transition ${
                sort === "upvotes" ? "bg-white/15 text-white" : "glass-subtle text-slate-400"
              }`}
            >
              Most Upvoted
            </button>
            <button
              onClick={() => setSort("newest")}
              className={`px-3 py-1.5 rounded-xl font-bold transition ${
                sort === "newest" ? "bg-white/15 text-white" : "glass-subtle text-slate-400"
              }`}
            >
              Newest First
            </button>
          </div>
        </div>
      </div>

      {/* Query Cards */}
      <div className="space-y-4">
        {queries.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 text-center space-y-2">
            <MessageSquareText className="w-8 h-8 text-sky-400 mx-auto opacity-75" />
            <p className="text-sm font-bold text-white">No matching queries found</p>
            <p className="text-xs text-slate-400">
              Scholar questions submitted inside the Course Classroom appear here automatically.
            </p>
          </div>
        ) : (
          queries.map((qItem) => (
            <div key={qItem.id} className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-bold">
                      {qItem.course.batchTag}
                    </span>
                    <span className="font-bold text-white">{qItem.course.title}</span>
                    <span className="text-slate-400">• {qItem.lessonItem.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <Link
                      href={`/scholar/${qItem.user.id}`}
                      target="_blank"
                      className="font-bold text-slate-200 hover:text-sky-300 inline-flex items-center gap-1"
                    >
                      <span>{qItem.user.fullName}</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                    <span>({qItem.user.email})</span>
                    <span>•</span>
                    <span>{qItem.category}</span>
                    <span>•</span>
                    <span>{qItem.timestampLabel}</span>
                    <span>•</span>
                    <span>{new Date(qItem.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-bold text-slate-200">
                    <ThumbsUp className="w-3 h-3 text-sky-400" />
                    <span>{qItem.upvotes}</span>
                  </span>
                  {qItem.facultyAnswer ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-[11px] font-bold text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/25 text-[11px] font-bold text-amber-300">
                      <Clock className="w-3.5 h-3.5" /> Open
                    </span>
                  )}
                  <button
                    onClick={() => handleDeleteQuery(qItem.id)}
                    disabled={busyId === qItem.id}
                    title="Delete Query"
                    className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/25 text-red-300 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-sm text-slate-100 leading-relaxed">
                {qItem.question}
              </div>

              {qItem.facultyAnswer && (
                <div className="bg-emerald-500/10 border border-emerald-400/25 rounded-2xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                    <span>Instructor Reply ({qItem.facultyName || "Faculty"})</span>
                    {qItem.answeredAt && (
                      <span className="text-[10px] font-normal text-emerald-200/75">
                        {new Date(qItem.answeredAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-emerald-100 whitespace-pre-wrap">{qItem.facultyAnswer}</p>
                </div>
              )}

              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">
                    <Sparkles className="w-3 h-3 text-sky-400" /> Quick Replies:
                  </span>
                  {QUICK_REPLIES.map((tpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDrafts((prev) => ({ ...prev, [qItem.id]: tpl }))}
                      className="text-[10px] px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 transition"
                    >
                      Template {idx + 1}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <textarea
                    rows={2}
                    value={drafts[qItem.id] ?? ""}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [qItem.id]: e.target.value }))
                    }
                    placeholder={
                      qItem.facultyAnswer
                        ? "Edit or update your instructor response..."
                        : "Write a detailed instructor response..."
                    }
                    className="flex-1 glass-input px-3.5 py-2.5 rounded-xl text-xs text-white placeholder:text-slate-500"
                  />
                  <button
                    onClick={() => handleSubmitReply(qItem.id)}
                    disabled={busyId === qItem.id || !(drafts[qItem.id] || "").trim()}
                    className="inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#0056D2] to-sky-500 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition self-stretch sm:self-end"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {busyId === qItem.id
                        ? "Publishing..."
                        : qItem.facultyAnswer
                          ? "Update Answer"
                          : "Resolve & Notify"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
