/**
 * @module src/components/admin/studio/GrowthKitTab.tsx
 * @description Ready-to-copy YouTube SEO, Shorts/Reels hook script, UTM funnel links, and Campus CR outreach kit per cohort.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Link2,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";

interface GrowthKitTabProps {
  course: {
    id: string;
    title: string;
    slug?: string;
    batchTag: string;
    durationLabel?: string | null;
    description?: string | null;
    pricePaise?: number;
    modules?: Array<{ title: string }>;
  };
}

type UtmSource = "youtube" | "yt_shorts" | "instagram" | "campus_cr" | "whatsapp";

function CopySnippetButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#084036] text-[#8EF3B8] text-[11px] font-semibold hover:bg-[#0B5447] transition shrink-0"
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? "Copied!" : label}</span>
    </button>
  );
}

export default function GrowthKitTab({ course }: GrowthKitTabProps) {
  const [utmSource, setUtmSource] = useState<UtmSource>("youtube");
  const defaultCampaign = useMemo(
    () =>
      `${course.batchTag || "cohort"}_firstyear`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, ""),
    [course.batchTag]
  );
  const [utmCampaign, setUtmCampaign] = useState(defaultCampaign);
  const [origin, setOrigin] = useState("https://sikshalive.online");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);
  const coursePath = `/courses/${course.slug || course.id}`;
  const cleanCampaign =
    utmCampaign
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "_") || "firstyear_funnel";

  const trackedCourseUrl = `${origin}${coursePath}?utm_source=${encodeURIComponent(
    utmSource
  )}&utm_medium=organic&utm_campaign=${encodeURIComponent(cleanCampaign)}`;

  const cleanPlainCourseUrl = `https://sikshalive.online${coursePath}?utm_source=youtube&utm_medium=video&utm_campaign=${encodeURIComponent(
    cleanCampaign
  )}`;

  const modulesPreview =
    course.modules && course.modules.length > 0
      ? course.modules
          .slice(0, 5)
          .map((m, idx) => `${idx + 1}. ${m.title}`)
          .join("\n")
      : `1. Core Foundations & 1st-Year Exam Blueprint\n2. Worked PYQs & Topic-Wise Quizzes\n3. Live Doubt Resolution & Final Assessment`;

  const isFree = !course.pricePaise || course.pricePaise === 0;
  const priceText = isFree
    ? "FREE enrollment"
    : `₹${Math.round((course.pricePaise || 0) / 100)} cohort pass`;

  const youtubeTitle = `${course.title} Complete 1st-Year Playlist (${course.batchTag}) | One-Shot + Free Quiz & Certificate`;

  const youtubeDescription = `Learn ${course.title} step-by-step for 1st-Year College & University Semester Exams!

Watch lectures right here on YouTube, then unlock the full practice workflow on SikshaLive (${priceText}):
👉 Join Cohort Free / Track Progress: ${cleanPlainCourseUrl}

What you get on SikshaLive:
✅ Topic-Wise DPP Quizzes & AI Study Copilot
✅ Structured Lecture Notes & Progress Tracking
✅ Weekly Campus Sprint Leaderboard (+50 XP per classmate invite)
✅ Employer-Verifiable Certificate (${course.durationLabel || course.batchTag})

Modules Covered:
${modulesPreview}

Have a question? Drop a comment or ask inside SikshaLive Doubt Desk!`;

  const pinnedComment = `📌 Free Quizzes, Practice Notes & Verifiable Certificate for ${course.title}:
👉 Enroll here: ${cleanPlainCourseUrl}
Invite your batchmates from your Dashboard to earn +50 XP on the Weekly Campus Sprint Leaderboard!`;

  const shortsScript = `[0:00 - 0:04 | HOOK]
"First-year exam aa rahe hain aur ${course.title} abhi bhi confusing lag raha hai? Sirf 3 steps mein poora syllabus lock karo."

[0:04 - 0:18 | VALUE + PROOF]
"Maine ${course.title} (${course.batchTag}) ki poori structured playlist aur topic-wise practice quizzes SikshaLive par organize kar di hain — jahan video ke saath-saath har chapter ka MCQ test, AI Study Copilot, aur attendance tracking milti hai."

[0:18 - 0:30 | CTA + VIRAL LOOP]
"Link pinned comment aur bio mein hai. Free account banao, apna Campus Invite link class group mein share karo (+50 XP milta hai), aur apna verified certificate earn karo!"`;

  const campusCrPitch = `Hi [CR / Club Lead Name]! 👋
Hum 1st-year engineering/science students ke liye **${course.title} (${course.batchTag})** launch kar rahe hain SikshaLive (MSME Udyam registered platform) par — jahan structured lectures ke saath topic-wise quizzes, AI doubt helper, aur employer-verified certificate milta hai.

Kya aap apni class/branch group mein free enrollment link share kar sakte ho?
👉 ${origin}${coursePath}?utm_source=campus_cr&utm_medium=whatsapp&utm_campaign=${encodeURIComponent(
    cleanCampaign
  )}

Plus, jo Campus Ambassador sabse zyada batchmates invite karega (har referral par +50 XP), hum use **100% Free Pro Cohort Coupon** de rahe hain. Batao agar aap Campus Lead ke liye interested ho!`;

  const examSurvivalEmail = `Subject: Exam Sprint: ${course.title} Notes, PYQ Quiz & Doubt Marathon

Hi [Student Name],

Your semester preparation for ${course.title} (${course.batchTag}) is ready on SikshaLive.
Instead of searching scattered links, use one organized workspace:
- Lecture modules with progress tracking
- Timed quizzes + AI Study Copilot explanations
- Verifiable Certificate on completion

Open your cohort now: ${origin}${coursePath}?utm_source=optin_email&utm_medium=email&utm_campaign=exam_sprint

Study Tip: Invite 2 classmates from your Dashboard (${origin}/dashboard#referral) to earn +100 bonus XP toward this week's Campus Sprint Top 10!

— Team SikshaLive`;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Overview Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#F4F3E8] via-white to-[#E7FCEB] border border-[#DCE5DD] p-6 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#084036] text-[#8EF3B8] text-[10px] font-semibold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Student Growth &amp; YouTube Funnel Kit</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E6E8E0] text-[11px] font-semibold text-[#084036]">
            {course.batchTag}
          </span>
        </div>
        <h2 className="text-xl font-headline font-semibold text-[#084036]">
          Turn YouTube Lectures &amp; 1st-Year Campus Channels into Cohort Signups
        </h2>
        <p className="text-xs text-[#4B5B56] max-w-3xl leading-relaxed">
          Copy pre-formatted UTM funnel links (tracked automatically in PostHog), YouTube video packaging, 30-second Shorts scripts, and anti-spam Campus CR outreach templates tailored specifically for{" "}
          <strong className="text-[#084036]">{course.title}</strong>.
        </p>
      </div>

      {/* UTM Funnel Builder */}
      <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#147A65]" />
            <h3 className="text-sm font-headline font-semibold text-[#084036]">
              1. PostHog-Tracked Course Funnel Link (UTM Builder)
            </h3>
          </div>
          <CopySnippetButton text={trackedCourseUrl} label="Copy Tracked URL" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-[#4B5B56] block">
              Traffic Channel (`utm_source`)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "youtube", label: "YouTube Video" },
                  { id: "yt_shorts", label: "YouTube Shorts" },
                  { id: "instagram", label: "Instagram Reels" },
                  { id: "campus_cr", label: "Campus CR" },
                  { id: "whatsapp", label: "WhatsApp Group" },
                ] as const
              ).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setUtmSource(ch.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    utmSource === ch.id
                      ? "bg-[#084036] text-[#8EF3B8] border-[#084036]"
                      : "bg-[#FAFBF8] text-[#4B5B56] border-[#E6E8E0] hover:border-[#084036]/40"
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-[#4B5B56] block">
              Campaign Tag (`utm_campaign`)
            </label>
            <input
              type="text"
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="e.g. btech_sem1_launch"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8E0] bg-[#FAFBF8] text-xs font-mono text-[#084036]"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] font-mono text-[11px] text-[#084036] break-all">
          {trackedCourseUrl}
        </div>
      </div>

      {/* YouTube Packaging + Shorts Script Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-[#147A65]" />
              <h3 className="text-sm font-headline font-semibold text-[#084036]">
                2. YouTube Title, Description &amp; Pinned Comment
              </h3>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#4B5B56]">Recommended Video Title</span>
              <CopySnippetButton text={youtubeTitle} label="Copy Title" />
            </div>
            <div className="p-3 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] text-xs font-medium text-[#084036]">
              {youtubeTitle}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#4B5B56]">Video Description CTA</span>
              <CopySnippetButton text={youtubeDescription} label="Copy Description" />
            </div>
            <pre className="p-3 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] text-[11px] text-[#4B5B56] whitespace-pre-wrap font-sans leading-relaxed max-h-48 overflow-y-auto">
              {youtubeDescription}
            </pre>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#4B5B56]">Pinned Comment CTA</span>
              <CopySnippetButton text={pinnedComment} label="Copy Pinned Comment" />
            </div>
            <pre className="p-3 rounded-2xl bg-[#E7FCEB]/55 border border-[#A7EBC0] text-[11px] text-[#084036] whitespace-pre-wrap font-sans leading-relaxed">
              {pinnedComment}
            </pre>
          </div>
        </div>

        <div className="space-y-6">
          {/* 30s Shorts / Reels Script */}
          <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#147A65]" />
                <h3 className="text-sm font-headline font-semibold text-[#084036]">
                  3. 30-Sec YouTube Shorts / Reels Script
                </h3>
              </div>
              <CopySnippetButton text={shortsScript} label="Copy Script" />
            </div>
            <pre className="p-3.5 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] text-xs text-[#4B5B56] whitespace-pre-wrap font-sans leading-relaxed">
              {shortsScript}
            </pre>
          </div>

          {/* Campus CR & Safe Opt-in Outreach */}
          <div className="bg-white rounded-3xl border border-[#E6E8E0] p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#147A65]" />
                <h3 className="text-sm font-headline font-semibold text-[#084036]">
                  4. 1st-Year Campus CR &amp; Opt-In Outreach
                </h3>
              </div>
            </div>
            <p className="text-[11px] text-[#6D7D77] leading-relaxed">
              Tip: Avoid sending unsolicited bulk cold emails to scraped student lists (protects your domain sender reputation). Use Campus CR 1-on-1 partnerships and opt-in Exam Survival updates below:
            </p>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#4B5B56] flex items-center gap-1">
                  <MessageSquare className="w-3 h-3 text-[#147A65]" />
                  <span>Campus CR WhatsApp / DM Pitch</span>
                </span>
                <CopySnippetButton text={campusCrPitch} label="Copy CR Pitch" />
              </div>
              <pre className="p-3 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] text-[11px] text-[#4B5B56] whitespace-pre-wrap font-sans leading-relaxed max-h-40 overflow-y-auto">
                {campusCrPitch}
              </pre>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#4B5B56]">
                  Opt-In Student Exam Sprint Email
                </span>
                <CopySnippetButton text={examSurvivalEmail} label="Copy Email Copy" />
              </div>
              <pre className="p-3 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] text-[11px] text-[#4B5B56] whitespace-pre-wrap font-sans leading-relaxed max-h-40 overflow-y-auto">
                {examSurvivalEmail}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
