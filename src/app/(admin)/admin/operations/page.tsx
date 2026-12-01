/**
 * @module src/app/(admin)/admin/operations/page.tsx
 * @description Admin Studio Faculty Doubt Resolution Console, Security Audit Ledger, and Cloud Health Telemetry.
 */
"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ShieldCheck,
  MessageSquareText,
  Send,
  CheckCircle2,
  Clock,
  Activity,
  Database,
  HardDrive,
  Zap,
  RefreshCw,
} from "lucide-react";

interface DoubtRow {
  id: string;
  category: string;
  timestampLabel: string;
  question: string;
  facultyAnswer: string | null;
  facultyName: string | null;
  answeredAt: string | null;
  createdAt: string;
  user: { id: string; fullName: string; email: string };
  course: { id: string; title: string; batchTag: string };
  lessonItem: { id: string; title: string };
}

interface AuditRow {
  id: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata: string | null;
  ipAddress: string | null;
  createdAt: string;
}

interface HealthSummary {
  status: string;
  database: string;
  latencyMs: number;
  services?: {
    storage: string;
    rateLimit: string;
    authCache: string;
    videoSigning: string;
  };
}

export default function AdminOperationsPage() {
  const [activeTab, setActiveTab] = useState<"doubts" | "audit">("doubts");
  const [doubtFilter, setDoubtFilter] = useState<"open" | "resolved" | "all">("open");
  const [doubts, setDoubts] = useState<DoubtRow[]>([]);
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [health, setHealth] = useState<HealthSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [healthRes, doubtsRes, logsRes] = await Promise.all([
        fetch("/api/health"),
        fetch(`/api/admin/doubts?status=${doubtFilter}`),
        fetch("/api/admin/audit-logs"),
      ]);

      if (healthRes.ok) {
        setHealth(await healthRes.json());
      }
      if (doubtsRes.ok) {
        const dJson = await doubtsRes.json();
        setDoubts(dJson.data?.doubts || []);
      }
      if (logsRes.ok) {
        const lJson = await logsRes.json();
        setLogs(lJson.data?.logs || []);
      }
    } finally {
      setLoading(false);
    }
  }, [doubtFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleResolveDoubt = async (doubtId: string) => {
    const answer = (replyDrafts[doubtId] || "").trim();
    if (answer.length < 3) return;
    setSubmittingId(doubtId);
    setBanner(null);

    try {
      const res = await fetch(`/api/admin/doubts/${doubtId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facultyAnswer: answer }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to publish answer");
      }
      setReplyDrafts((prev) => ({ ...prev, [doubtId]: "" }));
      setBanner("Faculty answer saved and student notified.");
      await loadData();
    } catch (err: any) {
      setBanner(err.message || "Error resolving doubt");
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <span className="px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 font-bold text-[11px] uppercase tracking-wider">
            Reliability &amp; Faculty Operations
          </span>
          <h1 className="font-headline font-extrabold text-2xl sm:text-3xl text-white tracking-tight mt-2">
            Operations, Doubts &amp; Audit Ledger
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Resolve scholar doubts, inspect immutable security audit logs, and monitor cloud backing infrastructure.
          </p>
        </div>

        <button
          onClick={loadData}
          className="inline-flex items-center gap-2 glass-button px-4 py-2 rounded-xl text-xs font-bold text-slate-200 hover:text-white self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* Infrastructure Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span>PostgreSQL</span>
            <Database className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-sm font-headline font-bold text-white">
            {health?.database === "connected" ? `Connected (${health.latencyMs}ms)` : "Checking..."}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span>Object Storage</span>
            <HardDrive className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-sm font-headline font-bold text-white capitalize">
            {health?.services?.storage || "Checking..."}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span>Rate Limit &amp; Cache</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-sm font-headline font-bold text-white uppercase">
            {health?.services?.rateLimit || "Checking..."}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span>Stream DRM</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-sm font-headline font-bold text-white uppercase">
            {health?.services?.videoSigning || "Checking..."}
          </div>
        </div>
      </div>

      {banner && (
        <div className="glass-subtle border border-emerald-400/30 text-emerald-200 px-4 py-3 rounded-2xl text-xs font-semibold">
          {banner}
        </div>
      )}

      {/* Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl glass-subtle border border-white/10">
          <button
            onClick={() => setActiveTab("doubts")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === "doubts"
                ? "bg-sky-500/20 text-sky-200 border border-sky-400/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Faculty Doubt Queue ({doubts.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("audit")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === "audit"
                ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security Audit Ledger ({logs.length})</span>
          </button>
        </div>

        {activeTab === "doubts" && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold">
            {(["open", "resolved", "all"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setDoubtFilter(status)}
                className={`px-3 py-1.5 rounded-xl capitalize transition ${
                  doubtFilter === status
                    ? "bg-white/15 text-white"
                    : "glass-subtle text-slate-400 hover:text-white"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === "doubts" ? (
        <div className="space-y-4">
          {doubts.length === 0 ? (
            <div className="glass-card rounded-3xl p-8 text-center text-sm text-slate-400">
              No {doubtFilter === "all" ? "" : doubtFilter} scholar doubts in the queue right now.
            </div>
          ) : (
            doubts.map((doubt) => (
              <div key={doubt.id} className="glass-card rounded-3xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-bold">
                      {doubt.course.batchTag}
                    </span>
                    <span className="font-bold text-white">{doubt.course.title}</span>
                    <span className="text-slate-400">• {doubt.lessonItem.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    {doubt.facultyAnswer ? (
                      <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                        <Clock className="w-3.5 h-3.5" /> Awaiting Faculty
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-xs text-slate-300">
                  <span className="font-bold text-white">{doubt.user.fullName}</span> ({doubt.user.email}){" "}
                  <span className="text-slate-500">[{doubt.category} {doubt.timestampLabel}]</span>
                </div>

                <p className="text-sm text-slate-100 bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">
                  {doubt.question}
                </p>

                {doubt.facultyAnswer && (
                  <div className="bg-emerald-500/10 border border-emerald-400/20 rounded-2xl p-3.5 text-xs text-emerald-100 space-y-1">
                    <div className="font-bold text-emerald-300">
                      Answered by {doubt.facultyName || "Faculty"}
                    </div>
                    <p>{doubt.facultyAnswer}</p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={replyDrafts[doubt.id] || ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [doubt.id]: e.target.value }))
                    }
                    placeholder={
                      doubt.facultyAnswer ? "Update faculty response..." : "Write a clear faculty response..."
                    }
                    className="flex-1 glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder:text-slate-500"
                  />
                  <button
                    onClick={() => handleResolveDoubt(doubt.id)}
                    disabled={submittingId === doubt.id || !(replyDrafts[doubt.id] || "").trim()}
                    className="inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#0056D2] to-sky-500 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submittingId === doubt.id ? "Saving..." : "Resolve & Notify"}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="glass-card rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.04] text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                      No audit events recorded yet. Admin actions and security events appear here automatically.
                    </td>
                  </tr>
                ) : (
                  logs.map((entry) => (
                    <tr key={entry.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                        {new Date(entry.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-semibold text-white">{entry.actorEmail}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-lg bg-indigo-500/15 border border-indigo-400/25 text-indigo-200 font-bold text-[10px]">
                          {entry.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {entry.targetType} • <span className="text-slate-400">{entry.targetId}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 font-mono text-[11px]">
                        {entry.ipAddress || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
