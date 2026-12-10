/**
 * @module src/components/admin/OutreachControlPanel.tsx
 * @description Admin Outreach Command Center for scheduling Sunday Masterclasses / Exam Survival Marathons,
 * reviewing 1st-Year Campus Ambassador applications, and dispatching opt-in email campaigns.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  Plus,
  Send,
  Trash2,
  Users,
} from "lucide-react";

interface LiveEventItem {
  id: string;
  slug: string;
  title: string;
  eventType: string;
  speakerName: string;
  description: string;
  scheduledAt: string;
  durationMin: number;
  meetingUrl: string | null;
  promoCouponCode: string | null;
  isPublished: boolean;
  _count: { rsvps: number };
}

interface OutreachLeadItem {
  id: string;
  leadType: string;
  fullName: string;
  email: string;
  phoneWhatsapp: string | null;
  collegeName: string | null;
  semesterBranch: string | null;
  optInEmails: boolean;
  status: string;
  notes: string | null;
  createdAt: string;
  event: { id: string; title: string } | null;
}

interface OutreachCounts {
  totalEvents: number;
  totalLeads: number;
  ambassadorApplications: number;
  eventRsvps: number;
  optInLeads: number;
  verifiedStudents: number;
}

export default function OutreachControlPanel({
  onBanner,
  onOpenCoupons,
}: {
  onBanner: (msg: string) => void;
  onOpenCoupons: () => void;
}) {
  const [events, setEvents] = useState<LiveEventItem[]>([]);
  const [leads, setLeads] = useState<OutreachLeadItem[]>([]);
  const [counts, setCounts] = useState<OutreachCounts>({
    totalEvents: 0,
    totalLeads: 0,
    ambassadorApplications: 0,
    eventRsvps: 0,
    optInLeads: 0,
    verifiedStudents: 0,
  });
  const [loading, setLoading] = useState(true);
  const [leadFilter, setLeadFilter] = useState<"ALL" | "CAMPUS_AMBASSADOR" | "EVENT_RSVP">("ALL");

  // New event creator state
  const [evTitle, setEvTitle] = useState("");
  const [evType, setEvType] = useState<"SUNDAY_MASTERCLASS" | "EXAM_SURVIVAL" | "ORIENTATION">(
    "SUNDAY_MASTERCLASS"
  );
  const [evSpeaker, setEvSpeaker] = useState("SikshaLive Faculty Team");
  const [evScheduled, setEvScheduled] = useState("");
  const [evDuration, setEvDuration] = useState(60);
  const [evMeetingUrl, setEvMeetingUrl] = useState("");
  const [evCoupon, setEvCoupon] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [creatingEvent, setCreatingEvent] = useState(false);

  // Campaign email state
  const [audience, setAudience] = useState<
    "opt_in_leads" | "event_rsvps" | "all_verified_students"
  >("opt_in_leads");
  const [campSubject, setCampSubject] = useState(
    "Sunday Free Live Masterclass + 1st-Year Exam Survival Kit | SikshaLive"
  );
  const [campTitle, setCampTitle] = useState("Join This Sunday's Free Live Masterclass!");
  const [campMessage, setCampMessage] = useState(
    "We are hosting a free interactive session tailored for 1st-year college students—covering core concepts, PYQ shortcuts, and an exclusive end-of-session Pro Batch coupon drop.\n\nReserve your free seat now and invite your classmates on /dashboard#referral (+50 XP each)."
  );
  const [campCtaPath, setCampCtaPath] = useState("/masterclasses");
  const [dispatching, setDispatching] = useState(false);

  const loadOutreach = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/outreach");
      if (res.ok) {
        const json = await res.json();
        setEvents(json.data?.events || []);
        setLeads(json.data?.leads || []);
        if (json.data?.counts) setCounts(json.data.counts);
      }
    } catch {
      onBanner("Error loading outreach & masterclass data.");
    } finally {
      setLoading(false);
    }
  }, [onBanner]);

  useEffect(() => {
    loadOutreach();
  }, [loadOutreach]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evScheduled) {
      onBanner("Error: Please pick a scheduled date and time for the live event.");
      return;
    }
    const parsedDate = new Date(evScheduled);
    if (Number.isNaN(parsedDate.getTime())) {
      onBanner("Error: Invalid date/time selected.");
      return;
    }

    setCreatingEvent(true);
    try {
      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: evTitle,
          eventType: evType,
          speakerName: evSpeaker,
          description: evDesc,
          scheduledAt: parsedDate.toISOString(),
          durationMin: evDuration,
          meetingUrl: evMeetingUrl || null,
          promoCouponCode: evCoupon || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to publish event");
      }
      onBanner(`Published live event "${evTitle}" to /masterclasses!`);
      setEvTitle("");
      setEvDesc("");
      setEvMeetingUrl("");
      setEvCoupon("");
      await loadOutreach();
    } catch (err: any) {
      onBanner(`Error: ${err.message || "Could not create event"}`);
    } finally {
      setCreatingEvent(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm("Remove this live event from /masterclasses?")) return;
    try {
      const res = await fetch(`/api/admin/events/${eventId}`, { method: "DELETE" });
      if (res.ok) {
        onBanner("Event removed.");
        await loadOutreach();
      }
    } catch {
      onBanner("Error deleting event.");
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, status: "NEW" | "CONTACTED" | "APPROVED") => {
    try {
      const res = await fetch(`/api/admin/outreach/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
        onBanner(`Lead marked as ${status}.`);
      }
    } catch {
      onBanner("Error updating lead status.");
    }
  };

  const handleDispatchCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setDispatching(true);
    try {
      const res = await fetch("/api/admin/outreach/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audience,
          subject: campSubject,
          title: campTitle,
          message: campMessage,
          ctaPathOrUrl: campCtaPath,
          ctaLabel: "Reserve Free Seat",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Campaign dispatch failed");
      }
      onBanner(json.data.message);
    } catch (err: any) {
      onBanner(`Error: ${err.message || "Unable to send outreach campaign"}`);
    } finally {
      setDispatching(false);
    }
  };

  const applyPreset = (preset: "sunday" | "exam" | "cr") => {
    if (preset === "sunday") {
      setCampSubject("Sunday Free Live Masterclass + Pro Scholarship Drop | SikshaLive");
      setCampTitle("Reserve Your Free Seat This Sunday!");
      setCampMessage(
        "Join our 1-hour interactive Sunday Live Masterclass built for 1st-year college students—high-yield concepts, live faculty Q&A, and a Pro cohort scholarship coupon revealed at session close."
      );
      setCampCtaPath("/masterclasses");
    } else if (preset === "exam") {
      setCampSubject("7-Day Exam Survival Doubt Marathon & PYQ Quiz Sprint | SikshaLive");
      setCampTitle("Last-Week Semester Exam Survival Sprint");
      setCampMessage(
        "Semester exams are right around the corner! Practice timed PYQ MCQs, ask step-by-step doubts inside SikshaLive, and claim your MSME Udyam verified course credential."
      );
      setCampCtaPath("/courses");
    } else {
      setCampSubject("Campus CR Partner Kit — Earn Free Pro Coupons & +50 XP | SikshaLive");
      setCampTitle("Your Campus Ambassador Action Kit");
      setCampMessage(
        "Share your personal /dashboard#referral link with your 1st-year WhatsApp batch group. Every verified classmate who joins earns you +50 XP toward this week's Top 10 Pro Scholarship reward!"
      );
      setCampCtaPath("/dashboard#referral");
    }
  };

  const visibleLeads =
    leadFilter === "ALL" ? leads : leads.filter((l) => l.leadType === leadFilter);

  return (
    <div className="space-y-6">
      {/* Outreach KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-4 space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
            Published Events
          </span>
          <div className="text-xl font-headline font-bold text-[#084036]">{counts.totalEvents}</div>
        </div>
        <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-4 space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
            Campus CR Applicants
          </span>
          <div className="text-xl font-headline font-bold text-[#084036]">
            {counts.ambassadorApplications}
          </div>
        </div>
        <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-4 space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6D7D77]">
            Masterclass RSVPs
          </span>
          <div className="text-xl font-headline font-bold text-[#084036]">{counts.eventRsvps}</div>
        </div>
        <div className="bg-[#E7FCEB]/60 border border-[#A7EBC0] rounded-2xl p-4 space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
            Opt-In Leads / Verified Students
          </span>
          <div className="text-xl font-headline font-bold text-[#084036]">
            {counts.optInLeads} / {counts.verifiedStudents}
          </div>
        </div>
      </div>

      {/* Create LiveEvent & Opt-In Email Campaign Dispatcher Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Publish Sunday Masterclass / Exam Survival Marathon */}
        <form
          onSubmit={handleCreateEvent}
          className="bg-white border border-[#E6E8E0] rounded-3xl p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#147A65]" />
            <h3 className="text-sm font-headline font-semibold text-[#084036]">
              Publish Sunday Masterclass / Exam Survival Event
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="e.g. 1st-Year Calculus & PYQ Sprint"
              className="sm:col-span-2 px-3.5 py-2 glass-input rounded-xl text-xs"
            />
            <select
              value={evType}
              onChange={(e) => setEvType(e.target.value as any)}
              className="px-3.5 py-2 glass-input rounded-xl text-xs"
            >
              <option value="SUNDAY_MASTERCLASS">Sunday Free Masterclass</option>
              <option value="EXAM_SURVIVAL">Exam Survival Doubt Marathon</option>
              <option value="ORIENTATION">1st-Year Orientation</option>
            </select>
            <input
              type="text"
              required
              value={evSpeaker}
              onChange={(e) => setEvSpeaker(e.target.value)}
              placeholder="Speaker name"
              className="px-3.5 py-2 glass-input rounded-xl text-xs"
            />
            <input
              type="datetime-local"
              required
              value={evScheduled}
              onChange={(e) => setEvScheduled(e.target.value)}
              className="px-3.5 py-2 glass-input rounded-xl text-xs"
            />
            <input
              type="number"
              min={15}
              max={360}
              value={evDuration}
              onChange={(e) => setEvDuration(Number(e.target.value) || 60)}
              placeholder="Duration (min)"
              className="px-3.5 py-2 glass-input rounded-xl text-xs"
            />
            <input
              type="url"
              value={evMeetingUrl}
              onChange={(e) => setEvMeetingUrl(e.target.value)}
              placeholder="https://... Teams / Live link (optional)"
              className="px-3.5 py-2 glass-input rounded-xl text-xs"
            />
            <input
              type="text"
              value={evCoupon}
              onChange={(e) => setEvCoupon(e.target.value.toUpperCase())}
              placeholder="Session Coupon Code (optional)"
              className="px-3.5 py-2 glass-input rounded-xl text-xs font-mono uppercase"
            />
          </div>

          <textarea
            rows={2}
            required
            value={evDesc}
            onChange={(e) => setEvDesc(e.target.value)}
            placeholder="Brief description of what 1st-year students will solve in this session..."
            className="w-full px-3.5 py-2 glass-input rounded-xl text-xs"
          />

          <button
            type="submit"
            disabled={creatingEvent}
            className="btn-forest px-4 py-2 text-xs gap-1.5 disabled:opacity-50"
          >
            {creatingEvent ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{creatingEvent ? "Publishing..." : "Publish to /masterclasses"}</span>
          </button>

          {events.length > 0 && (
            <div className="pt-3 border-t border-[#E6E8E0] space-y-2 max-h-48 overflow-y-auto">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#084036] truncate">{ev.title}</div>
                    <div className="text-[11px] text-[#6D7D77]">
                      {new Date(ev.scheduledAt).toLocaleString()} • {ev._count.rsvps} RSVPs
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(ev.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg shrink-0"
                    title="Delete event"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Opt-In Outreach Email Campaign Dispatcher */}
        <form
          onSubmit={handleDispatchCampaign}
          className="bg-white border border-[#E6E8E0] rounded-3xl p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#147A65]" />
              <h3 className="text-sm font-headline font-semibold text-[#084036]">
                Opt-In Student &amp; CR Email Campaign Dispatcher
              </h3>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold">
              <button
                type="button"
                onClick={() => applyPreset("sunday")}
                className="px-2.5 py-1 rounded-full bg-[#F3F2E7] hover:bg-[#8EF3B8]/50 text-[#084036]"
              >
                Sunday Preset
              </button>
              <button
                type="button"
                onClick={() => applyPreset("exam")}
                className="px-2.5 py-1 rounded-full bg-[#F3F2E7] hover:bg-[#8EF3B8]/50 text-[#084036]"
              >
                Exam Sprint
              </button>
              <button
                type="button"
                onClick={() => applyPreset("cr")}
                className="px-2.5 py-1 rounded-full bg-[#F3F2E7] hover:bg-[#8EF3B8]/50 text-[#084036]"
              >
                CR Kit
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as any)}
              className="px-3.5 py-2 glass-input rounded-xl text-xs"
            >
              <option value="opt_in_leads">All Opt-In Leads &amp; CRs ({counts.optInLeads})</option>
              <option value="event_rsvps">Masterclass RSVPs Only ({counts.eventRsvps})</option>
              <option value="all_verified_students">
                Verified Registered Students ({counts.verifiedStudents})
              </option>
            </select>
            <input
              type="text"
              value={campCtaPath}
              onChange={(e) => setCampCtaPath(e.target.value)}
              placeholder="CTA Link (/masterclasses or /courses)"
              className="px-3.5 py-2 glass-input rounded-xl text-xs"
            />
          </div>

          <input
            type="text"
            required
            value={campSubject}
            onChange={(e) => setCampSubject(e.target.value)}
            placeholder="Email subject line"
            className="w-full px-3.5 py-2 glass-input rounded-xl text-xs"
          />
          <input
            type="text"
            required
            value={campTitle}
            onChange={(e) => setCampTitle(e.target.value)}
            placeholder="Email hero heading"
            className="w-full px-3.5 py-2 glass-input rounded-xl text-xs"
          />
          <textarea
            rows={4}
            required
            value={campMessage}
            onChange={(e) => setCampMessage(e.target.value)}
            className="w-full px-3.5 py-2 glass-input rounded-xl text-xs"
          />

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-[11px] text-[#6D7D77]">
              Strictly sends to opted-in/verified users (max 50/batch) to protect domain reputation.
            </span>
            <button
              type="submit"
              disabled={dispatching}
              className="btn-forest px-4 py-2 text-xs gap-1.5 disabled:opacity-50"
            >
              {dispatching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{dispatching ? "Dispatching..." : "Send Opt-In Campaign"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Campus CR Applications & Masterclass RSVP Lead Table */}
      <div className="bg-white border border-[#E6E8E0] rounded-3xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 bg-[#FAFBF8] border-b border-[#E6E8E0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#147A65]" />
            <h3 className="text-sm font-headline font-semibold text-[#084036]">
              Campus Ambassador Applications &amp; Event RSVPs ({visibleLeads.length})
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
            {(["ALL", "CAMPUS_AMBASSADOR", "EVENT_RSVP"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setLeadFilter(f)}
                className={`px-3 py-1 rounded-full transition ${
                  leadFilter === f
                    ? "bg-[#084036] text-white"
                    : "bg-[#F3F2E7] text-[#4B5B56] hover:text-[#084036]"
                }`}
              >
                {f === "ALL" ? "All" : f === "CAMPUS_AMBASSADOR" ? "Campus CRs" : "Event RSVPs"}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenCoupons}
              className="px-3 py-1 rounded-full bg-[#E7FCEB] text-[#084036] border border-[#A7EBC0] ml-1"
            >
              Issue Pro Coupon →
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F3F2E7] border-b border-[#E6E8E0] text-[#4B5B56] uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="px-4 py-3">Applicant / Student</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">College &amp; Branch</th>
                <th className="px-4 py-3">WhatsApp</th>
                <th className="px-4 py-3">Status &amp; Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E8E0]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#6D7D77]">
                    Loading outreach records...
                  </td>
                </tr>
              ) : visibleLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#6D7D77]">
                    No Campus Ambassador applications or Masterclass RSVPs yet. Share /ambassadors and /masterclasses!
                  </td>
                </tr>
              ) : (
                visibleLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#FAFBF8]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#084036]">{lead.fullName}</div>
                      <div className="text-[11px] text-[#6D7D77]">{lead.email}</div>
                      {lead.notes && (
                        <p className="text-[11px] text-[#4B5B56] mt-0.5 max-w-xs">{lead.notes}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          lead.leadType === "CAMPUS_AMBASSADOR"
                            ? "bg-[#8EF3B8]/60 text-[#084036]"
                            : "bg-[#F3F2E7] text-[#4B5B56]"
                        }`}
                      >
                        {lead.leadType === "CAMPUS_AMBASSADOR" ? "Campus CR" : "Event RSVP"}
                      </span>
                      {lead.event && (
                        <div className="text-[10px] text-[#6D7D77] mt-1">{lead.event.title}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#4B5B56]">
                      <div>{lead.collegeName || "—"}</div>
                      <div className="text-[11px] text-[#6D7D77]">{lead.semesterBranch || ""}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#084036]">
                      {lead.phoneWhatsapp || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            lead.status === "APPROVED"
                              ? "bg-[#E7FCEB] text-[#147A65]"
                              : lead.status === "CONTACTED"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-[#F3F2E7] text-[#084036]"
                          }`}
                        >
                          {lead.status}
                        </span>
                        {lead.status !== "APPROVED" && (
                          <button
                            type="button"
                            onClick={() => handleUpdateLeadStatus(lead.id, "APPROVED")}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#084036] text-[#8EF3B8] text-[10px] font-semibold hover:bg-[#0B5447]"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Approve</span>
                          </button>
                        )}
                        {lead.status === "NEW" && (
                          <button
                            type="button"
                            onClick={() => handleUpdateLeadStatus(lead.id, "CONTACTED")}
                            className="px-2 py-1 rounded-full border border-[#E6E8E0] text-[#4B5B56] hover:text-[#084036] text-[10px] font-semibold"
                          >
                            Contacted
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
