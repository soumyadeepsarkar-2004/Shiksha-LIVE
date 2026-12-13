/**
 * @module src/components/student/LiveClassStrip.tsx
 * @description Interactive Microsoft Teams live class strip with live countdown ticker and
 * one-click verified cohort attendance logging.
 */
"use client";

import { useEffect, useState } from "react";
import { Radio, Video, ExternalLink, Clock, CheckCircle2 } from "lucide-react";

interface LiveClassStripProps {
  courseId: string;
  sessionTitle: string;
  teamsMeetingUrl: string;
  scheduledAt?: string | null;
  compact?: boolean;
}

function formatCountdown(targetMs: number, nowMs: number): { label: string; isLiveOrPast: boolean } {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { label: "Live Session Active", isLiveOrPast: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (days > 0) {
    return { label: `Starts in ${days}d ${hours}h ${mins}m`, isLiveOrPast: false };
  }
  return {
    label: `Starts in ${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`,
    isLiveOrPast: false,
  };
}

export default function LiveClassStrip({
  courseId,
  sessionTitle,
  teamsMeetingUrl,
  scheduledAt,
  compact = false,
}: LiveClassStripProps) {
  const [attendedToday, setAttendedToday] = useState(false);
  const [attendanceCount, setAttendanceCount] = useState<number>(0);
  const [marking, setMarking] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/courses/${courseId}/attendance`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && json?.success && json.data) {
          setAttendedToday(Boolean(json.data.attendedToday));
          setAttendanceCount(Number(json.data.attendanceCount || 0));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  useEffect(() => {
    if (!scheduledAt) {
      setNowMs(null);
      return;
    }
    setNowMs(Date.now());
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [scheduledAt]);

  const parsedTarget = scheduledAt ? new Date(scheduledAt).getTime() : NaN;
  const countdown =
    nowMs !== null && Number.isFinite(parsedTarget) && parsedTarget > 0
      ? formatCountdown(parsedTarget, nowMs)
      : null;

  const handleJoinAndLogAttendance = async () => {
    if (!attendedToday && !marking) {
      setMarking(true);
      try {
        const res = await fetch(`/api/courses/${courseId}/attendance`, { method: "POST" });
        const json = await res.json().catch(() => null);
        if (res.ok && json?.success) {
          setAttendedToday(true);
          setAttendanceCount(Number(json.data?.attendanceCount || attendanceCount + 1));
        }
      } catch {
        // Non-blocking: let student still join Teams
      } finally {
        setMarking(false);
      }
    }
  };

  return (
    <div
      className={`bg-[#084036] border-b border-[#1D3A31] text-white px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 ${
        compact ? "py-2" : "py-3.5"
      }`}
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center space-x-1 text-[10px] font-semibold text-[#084036] bg-[#8EF3B8] px-2.5 py-0.5 rounded-full">
            <Radio className="w-3 h-3 animate-pulse" />
            <span>LIVE ON MICROSOFT TEAMS</span>
          </span>

          <span className="text-xs text-white font-semibold">{sessionTitle}</span>

          {countdown && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-[#8EF3B8] border border-white/15">
              <Clock className="w-3 h-3" />
              <span>{countdown.label}</span>
            </span>
          )}
        </div>

        {!compact && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#C9E5DC]">
            <span>Interactive cohort masterclass &bull; Live faculty doubt clearance</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8EF3B8]">
              {attendedToday ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Present Today ({attendanceCount} total attended)</span>
                </>
              ) : attendanceCount > 0 ? (
                <span>{attendanceCount} live sessions attended</span>
              ) : null}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto shrink-0">
        {!attendedToday && (
          <button
            type="button"
            onClick={handleJoinAndLogAttendance}
            disabled={marking}
            className="px-3.5 py-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white transition disabled:opacity-50"
          >
            {marking ? "Logging..." : "Mark Present"}
          </button>
        )}

        <a
          href={teamsMeetingUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleJoinAndLogAttendance}
          className="btn-mint text-xs px-4 py-2 space-x-1.5"
        >
          <Video className="w-3.5 h-3.5" />
          <span>Join &amp; Log Attendance</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
