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
  messages?: Array<{
    id: string;
    senderName: string;
    senderRole: string;
    message: string;
    createdAt: string;
  }>;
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
  const [deskTab, setDeskTab] = useState<"doubts" | "contact">("doubts");
  const [status, setStatus] = useState<"open" | "resolved" | "all">("open");
  const [courseId, setCourseId] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<"newest" | "upvotes">("upvotes");
  const [searchQuery, setSearchQuery] = useState("");
  const [queries, setQueries] = useState<QueryItem[]>([]);
  const [contactItems, setContactItems] = useState<
    Array<{
      id: string;
      name: string;
      email: string;
      category: string;
      subject: string;
      message: string;
      status: string;
      createdAt: string;
    }>
  >([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [summary, setSummary] = useState<SummaryKPIs>({
    total: 0,
    openCount: 0,
    resolvedCount: 0,
    resolutionRatePct: 100,
  });
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [aiProposals, setAiProposals] = useState<
    Record<
      string,
      { draftReply: string; approvalNotice: string; recommendedAction: string }
    >
  >({});
  const [aiBusyId, setAiBusyId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleRequestAiDraft = async (id: string) => {
    setAiBusyId(id);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/ai-query-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doubtId: id }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Unable to draft AI response");
      }
      setAiProposals((prev) => ({
        ...prev,
        [id]: json.data,
      }));
    } catch (err: any) {
      setBanner({ type: "error", text: err.message || "AI draft request failed" });
    } finally {
      setAiBusyId(null);
    }
  };

  const loadQueries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status, sort });
      if (courseId) params.set("courseId", courseId);
      if (category) params.set("category", category);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());

      const [res, contactRes] = await Promise.all([
        fetch(`/api/admin/doubts?${params.toString()}`),
        fetch("/api/contact"),
      ]);
      if (res.ok) {
        const json = await res.json();
        setQueries(json.data?.doubts || []);
        setCourses(json.data?.courses || []);
        if (json.data?.summary) setSummary(json.data.summary);
      } else {
        setBanner({ type: "error", text: "Unable to load faculty doubt queries." });
      }
      if (contactRes.ok) {
        const cJson = await contactRes.json();
        setContactItems(cJson.data || []);
      }
    } catch {
      setBanner({ type: "error", text: "Network error loading queries." });
    } finally {
      setLoading(false);
    }
  }, [status, courseId, category, sort, searchQuery]);

  useEffect(() => {
    loadQueries();
  }, [loadQueries]);

  const handleToggleContactStatus = async (id: string, nextStatus: "OPEN" | "REVIEWED") => {
    setBusyId(id);
    setBanner(null);
    try {
      const res = await fetch("/api/contact", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (!res.ok) throw new Error("Unable to update ticket status");
      setContactItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
      );
      setBanner({ type: "success", text: `Support inquiry marked ${nextStatus}.` });
    } catch (err: any) {
      setBanner({ type: "error", text: err.message || "Failed to update support ticket" });
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmitReply = async (id: string) => {
    const answer = (drafts[id] || "").trim();
    if (answer.length < 3) {
      setBanner({ type: "error", text: "Instructor reply must be at least 3 characters." });
      return;
    }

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
      setBanner({ type: "success", text: "Instructor answer saved and student notified immediately." });
      await loadQueries();
    } catch (err: any) {
      setBanner({ type: "error", text: err.message || "Error saving instructor reply" });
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
        setBanner({ type: "success", text: "Query removed and logged to Audit Ledger." });
        await loadQueries();
      } else {
        setBanner({ type: "error", text: "Could not remove query right now." });
      }
    } catch {
      setBanner({ type: "error", text: "Network error while removing query." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6 text-[#084036]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6E8E0]">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] font-semibold text-[11px] uppercase tracking-wider inline-block">
            Faculty &amp; Teaching Assistant Desk
          </span>
          <h1 className="font-headline font-medium text-2xl sm:text-3xl text-[#084036] tracking-tight mt-2">
            Instructor Query Panel
          </h1>
          <p className="text-xs text-[#4B5B56] mt-1">
            Triage cohort questions by popularity, reply with structured guidance, and notify scholars in real time.
          </p>
        </div>

        <button
          onClick={loadQueries}
          className="btn-outline-forest gap-2 px-4 py-2 text-xs self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Sync Queries</span>
        </button>
      </div>

      {/* Live Query Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E6E8E0] rounded-2xl p-4 space-y-1 shadow-sm">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6D7D77]">
            Total Queries
          </span>
          <div className="text-2xl font-headline font-semibold text-[#084036]">{summary.total}</div>
        </div>
        <div className="bg-[#FFF8E6] border border-[#F4DF9F] rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A5400]">
            Awaiting Faculty
          </span>
          <div className="text-2xl font-headline font-semibold text-[#7A5400]">{summary.openCount}</div>
        </div>
        <div className="bg-[#E7FCEB] border border-[#A7EBC0] rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#147A65]">
            Resolved
          </span>
          <div className="text-2xl font-headline font-semibold text-[#084036]">{summary.resolvedCount}</div>
        </div>
        <div className="bg-[#084036] text-white rounded-2xl p-4 space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8EF3B8]">
            Resolution Rate
          </span>
          <div className="text-2xl font-headline font-semibold text-white">
            {summary.resolutionRatePct}%
          </div>
        </div>
      </div>

      {banner && (
        <div
          className={`px-4 py-3 rounded-2xl text-xs font-semibold border ${
            banner.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-[#E7FCEB] border-[#A7EBC0] text-[#084036]"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Desk Switcher: Cohort Doubts vs Public Contact Inbox */}
      <div className="inline-flex flex-wrap p-1 rounded-2xl sm:rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-xs font-semibold gap-1">
        <button
          type="button"
          onClick={() => setDeskTab("doubts")}
          className={`px-4 py-2 rounded-full transition ${
            deskTab === "doubts" ? "bg-[#084036] text-white" : "text-[#4B5B56] hover:text-[#084036]"
          }`}
        >
          Cohort Doubt Queue ({summary.openCount} open)
        </button>
        <button
          type="button"
          onClick={() => setDeskTab("contact")}
          className={`px-4 py-2 rounded-full transition ${
            deskTab === "contact" ? "bg-[#084036] text-white" : "text-[#4B5B56] hover:text-[#084036]"
          }`}
        >
          Contact &amp; Support Inbox ({contactItems.filter((c) => c.status === "OPEN").length} open)
        </button>
      </div>

      {deskTab === "contact" ? (
        <div className="space-y-3">
          {contactItems.length === 0 ? (
            <div className="bg-[#F4F3E8] border border-[#E6E8E0] rounded-3xl p-10 text-center space-y-2">
              <MessageSquareText className="w-8 h-8 text-[#084036] mx-auto opacity-75" />
              <p className="text-sm font-semibold text-[#084036]">No contact or grievance tickets yet</p>
              <p className="text-xs text-[#4B5B56]">
                Messages sent via the public /contact desk appear here for review.
              </p>
            </div>
          ) : (
            contactItems.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-white border border-[#E6E8E0] rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold uppercase ${
                        ticket.status === "OPEN"
                          ? "bg-[#FFF8E6] border border-[#F4DF9F] text-[#7A5400]"
                          : "bg-[#8EF3B8]/60 text-[#084036]"
                      }`}
                    >
                      {ticket.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] font-semibold uppercase">
                      {ticket.category}
                    </span>
                    <span className="text-[#6D7D77]">
                      {new Date(ticket.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm text-[#084036]">{ticket.subject}</h3>
                  <p className="text-xs text-[#4B5B56] whitespace-pre-wrap leading-relaxed">
                    {ticket.message}
                  </p>
                  <p className="text-[11px] text-[#6D7D77] pt-1">
                    From: <strong className="text-[#084036]">{ticket.name}</strong> ({ticket.email})
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`mailto:${ticket.email}?subject=${encodeURIComponent(`Re: ${ticket.subject}`)}`}
                    className="btn-outline-forest px-3.5 py-2 text-xs"
                  >
                    Reply Email
                  </a>
                  <button
                    type="button"
                    disabled={busyId === ticket.id}
                    onClick={() =>
                      handleToggleContactStatus(
                        ticket.id,
                        ticket.status === "OPEN" ? "REVIEWED" : "OPEN"
                      )
                    }
                    className="btn-forest px-3.5 py-2 text-xs disabled:opacity-50"
                  >
                    {ticket.status === "OPEN" ? "Mark Reviewed" : "Reopen"}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <>
          {/* Search & Multi-Filter Bar */}
      <div className="bg-white border border-[#E6E8E0] rounded-3xl p-4 space-y-3 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-[#6D7D77] absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student name, email, question, or lesson..."
              className="w-full pl-9 pr-3 py-2 glass-input rounded-xl text-xs"
            />
          </div>

          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="px-3 py-2 glass-input rounded-xl text-xs"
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
            className="px-3 py-2 glass-input rounded-xl text-xs"
          >
            <option value="">All Categories</option>
            <option value="Conceptual">Conceptual</option>
            <option value="Derivation">Derivation</option>
            <option value="Calculation">Calculation</option>
            <option value="Exam Shortcut">Exam Shortcut</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex p-1 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-xs font-semibold">
            {(["open", "resolved", "all"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3.5 py-1.5 rounded-full capitalize transition ${
                  status === s ? "bg-[#084036] text-white" : "text-[#4B5B56] hover:text-[#084036]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#6D7D77] font-semibold">Sort:</span>
            <button
              onClick={() => setSort("upvotes")}
              className={`px-3.5 py-1.5 rounded-full font-semibold transition ${
                sort === "upvotes" ? "bg-[#084036] text-white" : "bg-[#F3F2E7] text-[#4B5B56]"
              }`}
            >
              Most Upvoted
            </button>
            <button
              onClick={() => setSort("newest")}
              className={`px-3.5 py-1.5 rounded-full font-semibold transition ${
                sort === "newest" ? "bg-[#084036] text-white" : "bg-[#F3F2E7] text-[#4B5B56]"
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
          <div className="bg-[#F4F3E8] border border-[#E6E8E0] rounded-3xl p-10 text-center space-y-2">
            <MessageSquareText className="w-8 h-8 text-[#084036] mx-auto opacity-75" />
            <p className="text-sm font-semibold text-[#084036]">No matching queries found</p>
            <p className="text-xs text-[#4B5B56]">
              Scholar questions submitted inside the Course Classroom appear here automatically.
            </p>
          </div>
        ) : (
          queries.map((qItem) => (
            <div key={qItem.id} className="bg-white border border-[#E6E8E0] rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] font-semibold">
                      {qItem.course.batchTag}
                    </span>
                    <span className="font-semibold text-[#084036]">{qItem.course.title}</span>
                    <span className="text-[#6D7D77]">• {qItem.lessonItem.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6D7D77]">
                    <Link
                      href={`/scholar/${qItem.user.id}`}
                      target="_blank"
                      className="font-semibold text-[#084036] hover:text-[#147A65] inline-flex items-center gap-1"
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
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[11px] font-semibold text-[#084036]">
                    <ThumbsUp className="w-3 h-3 text-[#147A65]" />
                    <span>{qItem.upvotes}</span>
                  </span>
                  {qItem.facultyAnswer ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#8EF3B8] text-[11px] font-semibold text-[#084036]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF8E6] border border-[#F4DF9F] text-[11px] font-semibold text-[#7A5400]">
                      <Clock className="w-3.5 h-3.5" /> Open
                    </span>
                  )}
                  <button
                    onClick={() => handleDeleteQuery(qItem.id)}
                    disabled={busyId === qItem.id}
                    title="Delete Query"
                    className="p-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-4 text-sm text-[#084036] leading-relaxed">
                {qItem.question}
              </div>

              {qItem.messages && qItem.messages.length > 0 ? (
                <div className="space-y-2">
                  {qItem.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-2xl p-3.5 border space-y-1 text-xs ${
                        msg.senderRole === "ADMIN"
                          ? "bg-[#E7FCEB] border-[#A7EBC0] text-[#084036]"
                          : "bg-[#F3F2E7] border-[#E6E8E0] text-[#084036]"
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span>
                          {msg.senderRole === "ADMIN"
                            ? `Instructor (${msg.senderName})`
                            : `${msg.senderName} (Student Follow-up)`}
                        </span>
                        <span className="text-[10px] font-normal text-[#4B5B56]">
                          {new Date(msg.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap">{msg.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                qItem.facultyAnswer && (
                  <div className="bg-[#E7FCEB] border border-[#A7EBC0] rounded-2xl p-4 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#084036]">
                      <span>Instructor Reply ({qItem.facultyName || "Faculty"})</span>
                      {qItem.answeredAt && (
                        <span className="text-[10px] font-normal text-[#4B5B56]">
                          {new Date(qItem.answeredAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#084036] whitespace-pre-wrap">{qItem.facultyAnswer}</p>
                  </div>
                )
              )}

              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6D7D77] uppercase tracking-wider mr-1">
                    <Sparkles className="w-3 h-3 text-[#147A65]" /> Quick Replies:
                  </span>
                  {QUICK_REPLIES.map((tpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDrafts((prev) => ({ ...prev, [qItem.id]: tpl }))}
                      className="text-[10px] px-3 py-1 rounded-full bg-[#F3F2E7] hover:bg-[#8EF3B8]/50 border border-[#E6E8E0] text-[#084036] transition"
                    >
                      Template {idx + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={aiBusyId === qItem.id}
                    onClick={() => handleRequestAiDraft(qItem.id)}
                    className="text-[10px] px-3 py-1 rounded-full bg-[#084036] hover:bg-[#052E27] text-[#8EF3B8] font-semibold inline-flex items-center gap-1 transition disabled:opacity-50"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>
                      {aiBusyId === qItem.id ? "Drafting Proposal..." : "AI Assist Draft"}
                    </span>
                  </button>
                </div>

                {aiProposals[qItem.id] && (
                  <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-amber-900">
                        Pending Admin Approval — {aiProposals[qItem.id].recommendedAction}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDrafts((prev) => ({
                              ...prev,
                              [qItem.id]: aiProposals[qItem.id].draftReply,
                            }));
                            setAiProposals((prev) => {
                              const next = { ...prev };
                              delete next[qItem.id];
                              return next;
                            });
                          }}
                          className="px-3 py-1 rounded-full bg-[#084036] text-[#8EF3B8] font-semibold text-[11px] hover:bg-[#052E27] transition"
                        >
                          Approve &amp; Load Draft
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setAiProposals((prev) => {
                              const next = { ...prev };
                              delete next[qItem.id];
                              return next;
                            })
                          }
                          className="px-2.5 py-1 rounded-full border border-amber-300 text-amber-900 text-[11px] hover:bg-amber-100 transition"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-amber-800">
                      {aiProposals[qItem.id].approvalNotice}
                    </p>
                    <p className="p-2.5 rounded-xl bg-white border border-amber-200 text-[#084036] whitespace-pre-wrap">
                      {aiProposals[qItem.id].draftReply}
                    </p>
                  </div>
                )}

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
                    className="flex-1 glass-input px-3.5 py-2.5 rounded-xl text-xs"
                  />
                  <button
                    onClick={() => handleSubmitReply(qItem.id)}
                    disabled={busyId === qItem.id || (drafts[qItem.id] || "").trim().length < 3}
                    className="btn-forest gap-1.5 text-xs px-5 py-2.5 disabled:opacity-50 self-stretch sm:self-end"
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
        </>
      )}
    </div>
  );
}
