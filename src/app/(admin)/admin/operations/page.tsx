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
  Download,
  Tag,
  Star,
  Trash2,
  Users,
  Megaphone,
} from "lucide-react";
import CouponManagerPanel from "@/components/admin/CouponManagerPanel";
import OutreachControlPanel from "@/components/admin/OutreachControlPanel";

interface AmbassadorRow {
  id: string;
  fullName: string;
  email: string;
  referralCode: string | null;
  referralsCount: number;
  bonusXp: number;
}

interface AdminReviewRow {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  updatedAt: string;
  courseId: string;
  courseTitle: string;
  courseBatchTag: string;
  authorName: string;
  authorEmail: string;
}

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
  messages?: Array<{
    id: string;
    senderRole: string;
    senderName: string;
    body: string;
    createdAt: string;
  }>;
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
    monitoring?: string;
    payments?: string;
    email?: string;
    supportEmail?: string;
    oauth?: string;
  };
}

export default function AdminOperationsPage() {
  const [activeTab, setActiveTab] = useState<
    "doubts" | "audit" | "coupons" | "reviews" | "ambassadors" | "outreach"
  >("doubts");
  const [doubtFilter, setDoubtFilter] = useState<"open" | "resolved" | "all">("open");
  const [doubts, setDoubts] = useState<DoubtRow[]>([]);
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [ambassadors, setAmbassadors] = useState<AmbassadorRow[]>([]);
  const [totalReferredSignups, setTotalReferredSignups] = useState(0);
  const [health, setHealth] = useState<HealthSummary | null>(null);
  const [healthError, setHealthError] = useState(false);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setHealthError(false);
    try {
      const [healthRes, doubtsRes, logsRes, reviewsRes, referralsRes] = await Promise.all([
        fetch("/api/health"),
        fetch(`/api/admin/doubts?status=${doubtFilter}`),
        fetch("/api/admin/audit-logs"),
        fetch("/api/admin/reviews"),
        fetch("/api/admin/referrals"),
      ]);

      if (healthRes.ok) {
        setHealth(await healthRes.json());
      } else {
        setHealthError(true);
      }
      if (doubtsRes.ok) {
        const dJson = await doubtsRes.json();
        setDoubts(dJson.data?.doubts || []);
      }
      if (logsRes.ok) {
        const lJson = await logsRes.json();
        setLogs(lJson.data?.logs || []);
      }
      if (reviewsRes.ok) {
        const rJson = await reviewsRes.json();
        setReviews(rJson.data?.reviews || []);
      }
      if (referralsRes.ok) {
        const refJson = await referralsRes.json();
        setAmbassadors(refJson.data?.ambassadors || []);
        setTotalReferredSignups(refJson.data?.totalReferredSignups || 0);
      }
    } catch {
      setHealthError(true);
      setBanner("Error loading operations telemetry. Click Refresh Telemetry to retry.");
    } finally {
      setLoading(false);
    }
  }, [doubtFilter]);

  const handleDownloadBackup = async () => {
    setDownloadingBackup(true);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/backup");
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error?.message || `Backup failed (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sikshalive-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setBanner(`Error downloading snapshot: ${err.message || "Try again shortly."}`);
    } finally {
      setDownloadingBackup(false);
    }
  };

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

  const handleDeleteReview = async (rev: AdminReviewRow) => {
    setSubmittingId(rev.id);
    setBanner(null);
    try {
      const res = await fetch(`/api/courses/${rev.courseId}/reviews?reviewId=${encodeURIComponent(rev.id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to delete review");
      }
      setBanner(`Removed review by ${rev.authorName} from ${rev.courseTitle}.`);
      await loadData();
    } catch (err: any) {
      setBanner(err.message || "Error deleting review");
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6 text-[#084036]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6E8E0]">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#8EF3B8] text-[#084036] font-semibold text-[11px] uppercase tracking-wider inline-block">
            Reliability &amp; Faculty Operations
          </span>
          <h1 className="font-headline font-medium text-2xl sm:text-3xl text-[#084036] tracking-tight mt-2">
            Operations, Doubts &amp; Audit Ledger
          </h1>
          <p className="text-xs text-[#4B5B56] mt-1">
            Resolve scholar doubts, inspect immutable security audit logs, and monitor cloud backing infrastructure.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleDownloadBackup}
            disabled={downloadingBackup}
            className="btn-forest gap-2 px-4 py-2 text-xs disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloadingBackup ? "Exporting..." : "Download DB Snapshot"}</span>
          </button>
          <button
            onClick={loadData}
            className="btn-outline-forest gap-2 px-4 py-2 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {/* Infrastructure Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#E6E8E0] rounded-2xl p-4 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#6D7D77]">
            <span>PostgreSQL</span>
            <Database className="w-4 h-4 text-[#147A65]" />
          </div>
          <div className="text-sm font-headline font-semibold text-[#084036]">
            {health?.database === "connected"
              ? `Connected (${health.latencyMs}ms)`
              : healthError
              ? "Unavailable"
              : "Checking..."}
          </div>
        </div>

        <div className="bg-white border border-[#E6E8E0] rounded-2xl p-4 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#6D7D77]">
            <span>Object Storage</span>
            <HardDrive className="w-4 h-4 text-[#084036]" />
          </div>
          <div className="text-sm font-headline font-semibold text-[#084036] capitalize">
            {health?.services?.storage || (healthError ? "Unavailable" : "Checking...")}
          </div>
        </div>

        <div className="bg-white border border-[#E6E8E0] rounded-2xl p-4 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#6D7D77]">
            <span>Rate Limit &amp; Cache</span>
            <Zap className="w-4 h-4 text-[#147A65]" />
          </div>
          <div className="text-sm font-headline font-semibold text-[#084036] uppercase">
            {health?.services?.rateLimit || (healthError ? "Unavailable" : "Checking...")}
          </div>
        </div>

        <div className="bg-white border border-[#E6E8E0] rounded-2xl p-4 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#6D7D77]">
            <span>Stream DRM</span>
            <Activity className="w-4 h-4 text-[#084036]" />
          </div>
          <div className="text-sm font-headline font-semibold text-[#084036] uppercase">
            {health?.services?.videoSigning || (healthError ? "Unavailable" : "Checking...")}
          </div>
        </div>
      </div>

      {/* Production Readiness & Service Monitors Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl px-4 py-3 flex items-center justify-between">
          <span className="text-[#4B5B56] font-medium">Error Telemetry</span>
          <span className="font-semibold text-[#084036] uppercase">
            {health?.services?.monitoring || "checking"}
          </span>
        </div>
        <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl px-4 py-3 flex items-center justify-between">
          <span className="text-[#4B5B56] font-medium">Payment Gateway</span>
          <span className="font-semibold text-[#084036] uppercase">
            {health?.services?.payments || "checking"}
          </span>
        </div>
        <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl px-4 py-3 flex items-center justify-between">
          <span className="text-[#4B5B56] font-medium">Google OAuth</span>
          <span className="font-semibold text-[#084036] uppercase">
            {health?.services?.oauth || "checking"}
          </span>
        </div>
        <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl px-4 py-3 flex items-center justify-between">
          <span className="text-[#4B5B56] font-medium">SMTP Email</span>
          <span className="font-semibold text-[#084036] uppercase">
            {health?.services?.email || "checking"}
          </span>
        </div>
      </div>

      {banner && (
        <div
          className={`px-4 py-3 rounded-2xl text-xs font-semibold border ${
            banner.toLowerCase().includes("error") || banner.toLowerCase().includes("failed")
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-[#E7FCEB] border-[#A7EBC0] text-[#084036]"
          }`}
        >
          {banner}
        </div>
      )}

      {/* Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap p-1 rounded-2xl sm:rounded-full bg-[#F3F2E7] border border-[#E6E8E0] gap-1 max-w-full">
          <button
            onClick={() => setActiveTab("doubts")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition ${
              activeTab === "doubts"
                ? "bg-[#084036] text-white"
                : "text-[#4B5B56] hover:text-[#084036]"
            }`}
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Faculty Doubt Queue ({doubts.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("audit")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition ${
              activeTab === "audit"
                ? "bg-[#084036] text-white"
                : "text-[#4B5B56] hover:text-[#084036]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security Audit Ledger ({logs.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("coupons")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition ${
              activeTab === "coupons"
                ? "bg-[#084036] text-white"
                : "text-[#4B5B56] hover:text-[#084036]"
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Promo Coupons</span>
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition ${
              activeTab === "reviews"
                ? "bg-[#084036] text-white"
                : "text-[#4B5B56] hover:text-[#084036]"
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Scholar Reviews ({reviews.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("ambassadors")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition ${
              activeTab === "ambassadors"
                ? "bg-[#084036] text-white"
                : "text-[#4B5B56] hover:text-[#084036]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Campus Ambassadors ({totalReferredSignups})</span>
          </button>
          <button
            onClick={() => setActiveTab("outreach")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition ${
              activeTab === "outreach"
                ? "bg-[#084036] text-white"
                : "text-[#4B5B56] hover:text-[#084036]"
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Outreach &amp; Events</span>
          </button>
        </div>

        {activeTab === "doubts" && (
          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
            {(["open", "resolved", "all"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setDoubtFilter(status)}
                className={`px-3.5 py-1.5 rounded-full capitalize transition ${
                  doubtFilter === status
                    ? "bg-[#084036] text-white"
                    : "bg-[#F3F2E7] text-[#4B5B56] hover:text-[#084036]"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === "outreach" ? (
        <OutreachControlPanel
          onBanner={setBanner}
          onOpenCoupons={() => setActiveTab("coupons")}
        />
      ) : activeTab === "ambassadors" ? (
        <div className="space-y-4">
          <div className="bg-[#F4F3E8] border border-[#E6E8E0] rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-sm font-headline font-semibold text-[#084036]">
                Campus Ambassador &amp; Student Referral Tracker
              </h2>
              <p className="text-xs text-[#4B5B56]">
                Total referred student signups: <strong className="text-[#084036]">{totalReferredSignups}</strong> • Each verified signup awards <strong>+50 XP</strong> on the Weekly Campus Sprint Leaderboard. Reward top Campus CRs with scholarship coupons.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("coupons")}
              className="btn-forest px-4 py-2 text-xs gap-1.5 shrink-0"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Create CR Reward Coupon</span>
            </button>
          </div>

          <div className="bg-white border border-[#E6E8E0] rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F3F2E7] border-b border-[#E6E8E0] text-[#4B5B56] uppercase text-[10px] tracking-wider font-semibold">
                  <tr>
                    <th className="px-4 py-3">Ambassador</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Invite Code</th>
                    <th className="px-4 py-3">Classmates Joined</th>
                    <th className="px-4 py-3">Bonus XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E8E0]">
                  {ambassadors.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[#6D7D77]">
                        No referred student signups recorded yet. Students can copy their personal Campus Invite Link from /dashboard#referral.
                      </td>
                    </tr>
                  ) : (
                    ambassadors.map((amb) => (
                      <tr key={amb.id} className="hover:bg-[#FAFBF8]">
                        <td className="px-4 py-3 font-semibold text-[#084036]">{amb.fullName}</td>
                        <td className="px-4 py-3 text-[#4B5B56]">{amb.email}</td>
                        <td className="px-4 py-3 font-mono font-semibold text-[#147A65]">
                          {amb.referralCode || "—"}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#084036]">
                          {amb.referralsCount}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E7FCEB] text-[#084036] font-semibold text-[11px]">
                            +{amb.bonusXp} XP
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === "coupons" ? (
        <CouponManagerPanel onBanner={setBanner} />
      ) : activeTab === "reviews" ? (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="bg-[#F4F3E8] border border-[#E6E8E0] rounded-3xl p-8 text-center text-sm text-[#4B5B56]">
              No cohort reviews have been published yet.
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-[#E6E8E0] rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036] font-bold">
                      {rev.rating} / 5 ★
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] font-semibold">
                      {rev.courseBatchTag}
                    </span>
                    <span className="font-semibold text-[#084036]">{rev.courseTitle}</span>
                  </div>
                  {rev.title && <h3 className="text-sm font-semibold text-[#084036]">{rev.title}</h3>}
                  <p className="text-xs text-[#4B5B56] leading-relaxed">{rev.comment}</p>
                  <p className="text-[11px] text-[#6D7D77]">
                    By <strong className="text-[#084036]">{rev.authorName}</strong> ({rev.authorEmail}) •{" "}
                    {new Date(rev.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReview(rev)}
                  disabled={submittingId === rev.id}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-semibold text-red-700 shrink-0 disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{submittingId === rev.id ? "Removing..." : "Remove Review"}</span>
                </button>
              </div>
            ))
          )}
        </div>
      ) : activeTab === "doubts" ? (
        <div className="space-y-4">
          {doubts.length === 0 ? (
            <div className="bg-[#F4F3E8] border border-[#E6E8E0] rounded-3xl p-8 text-center text-sm text-[#4B5B56]">
              No {doubtFilter === "all" ? "" : doubtFilter} scholar doubts in the queue right now.
            </div>
          ) : (
            doubts.map((doubt) => (
              <div key={doubt.id} className="bg-white border border-[#E6E8E0] rounded-3xl p-5 space-y-3 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] font-semibold">
                      {doubt.course.batchTag}
                    </span>
                    <span className="font-semibold text-[#084036]">{doubt.course.title}</span>
                    <span className="text-[#6D7D77]">• {doubt.lessonItem.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    {doubt.facultyAnswer ? (
                      <span className="inline-flex items-center gap-1 text-[#084036] bg-[#8EF3B8] px-2.5 py-0.5 rounded-full font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#7A5400] bg-[#FFF8E6] border border-[#F4DF9F] px-2.5 py-0.5 rounded-full font-semibold">
                        <Clock className="w-3.5 h-3.5" /> Awaiting Faculty
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-xs text-[#4B5B56]">
                  <span className="font-semibold text-[#084036]">{doubt.user.fullName}</span> ({doubt.user.email}){" "}
                  <span className="text-[#6D7D77]">[{doubt.category} {doubt.timestampLabel}]</span>
                </div>

                <p className="text-sm text-[#084036] bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-3.5">
                  {doubt.question}
                </p>

                {doubt.facultyAnswer && (
                  <div className="bg-[#E7FCEB] border border-[#A7EBC0] rounded-2xl p-3.5 text-xs text-[#084036] space-y-1">
                    <div className="font-semibold text-[#084036]">
                      Answered by {doubt.facultyName || "Faculty"}
                    </div>
                    <p>{doubt.facultyAnswer}</p>
                  </div>
                )}

                {doubt.messages && doubt.messages.length > 0 && (
                  <div className="space-y-1.5 pl-3 border-l-2 border-[#E6E8E0]">
                    {doubt.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-xl px-3 py-2 text-xs ${
                          msg.senderRole === "ADMIN"
                            ? "bg-[#E7FCEB]/70 text-[#084036]"
                            : "bg-[#F3F2E7] text-[#084036]"
                        }`}
                      >
                        <span className="font-semibold">
                          {msg.senderRole === "ADMIN" ? `${msg.senderName} (Faculty)` : msg.senderName}:{" "}
                        </span>
                        <span>{msg.body}</span>
                      </div>
                    ))}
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
                    className="flex-1 glass-input px-3.5 py-2 rounded-xl text-xs"
                  />
                  <button
                    onClick={() => handleResolveDoubt(doubt.id)}
                    disabled={submittingId === doubt.id || (replyDrafts[doubt.id] || "").trim().length < 3}
                    className="btn-forest gap-1.5 text-xs px-4 py-2 disabled:opacity-50"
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
        <div className="bg-white border border-[#E6E8E0] rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3F2E7] border-b border-[#E6E8E0] text-[#4B5B56] uppercase text-[10px] tracking-wider font-semibold">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E8E0]">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#6D7D77]">
                      No audit events recorded yet. Admin actions and security events appear here automatically.
                    </td>
                  </tr>
                ) : (
                  logs.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[#FAFBF8]">
                      <td className="px-4 py-3 text-[#6D7D77] whitespace-nowrap">
                        {new Date(entry.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#084036]">{entry.actorEmail}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] font-semibold text-[10px]">
                          {entry.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#4B5B56]">
                        {entry.targetType} • <span className="text-[#6D7D77]">{entry.targetId}</span>
                      </td>
                      <td className="px-4 py-3 text-[#6D7D77] font-mono text-[11px]">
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
