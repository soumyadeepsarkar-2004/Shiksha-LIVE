/**
 * @module src/components/social/SocialShareToolkit.tsx
 * @description Reusable one-click social sharing toolkit with customizable captions, pre-filled
 * sharing intents (LinkedIn, X, DEV.to, Hashnode, GitHub README, Notion, WhatsApp),
 * optional PNG pass auto-download, and native Web Share API file attachment support.
 */
"use client";

import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  Code2,
  Copy,
  FileText,
  MessageCircle,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
} from "lucide-react";
import {
  buildGitHubReadmeSnippet,
  buildPlatformShareAction,
  type LinkedInCertificationMeta,
  type SocialPlatformId,
} from "@/lib/social-share";

interface SocialShareToolkitProps {
  title: string;
  defaultCaption: string;
  shareUrl: string;
  ogImageUrl?: string;
  badgeLabel?: string;
  tags?: string[];
  linkedinCert?: LinkedInCertificationMeta;
  /**
   * Optional PNG generator callback (e.g., from IdCardGenerator's WYSIWYG canvas).
   * When present, lets the user auto-download the customized PNG pass or share the PNG file
   * directly via navigator.share({ files }).
   */
  onGetPngBlob?: () => Promise<Blob | null> | Blob | null;
  /**
   * Optional lazy resolver invoked right before opening a platform composer so signed
   * verification links (/pass/[token]) and dynamic visual OG card URLs stay 100% synced.
   */
  onResolveShareContext?: () => Promise<{
    shareUrl: string;
    ogImageUrl: string;
    title?: string;
  } | null>;
  showOgPreview?: boolean;
  downloadFileName?: string;
  heading?: string;
  subtext?: string;
  className?: string;
}

export default function SocialShareToolkit({
  title,
  defaultCaption,
  shareUrl,
  ogImageUrl,
  badgeLabel,
  tags,
  linkedinCert,
  onGetPngBlob,
  onResolveShareContext,
  showOgPreview = false,
  downloadFileName = "sikshalive-credential.png",
  heading = "Share Across Social & Developer Profiles",
  subtext = "Customize your announcement caption below, then click any platform to pre-fill or copy a ready-to-post snippet.",
  className = "",
}: SocialShareToolkitProps) {
  const [caption, setCaption] = useState(defaultCaption);
  const [isCustomEdited, setIsCustomEdited] = useState(false);
  const [autoDownloadOnShare, setAutoDownloadOnShare] = useState(Boolean(onGetPngBlob));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [canWebShareFiles, setCanWebShareFiles] = useState(false);

  // Sync live customizer changes (e.g., name/role/cohort edits) until user edits the caption manually
  useEffect(() => {
    if (!isCustomEdited) {
      setCaption(defaultCaption);
    }
  }, [defaultCaption, isCustomEdited]);

  useEffect(() => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      setCanWebShareFiles(true);
    }
  }, []);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((curr) => (curr === msg ? null : curr));
    }, 3400);
  };

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.focus();
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  };

  const triggerBlobDownload = (blob: Blob) => {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = downloadFileName;
    link.click();
    URL.revokeObjectURL(objectUrl);
  };

  const resolveActiveSharePayload = async () => {
    let activeShareUrl = shareUrl;
    let activeOgImageUrl = ogImageUrl;
    let activeTitle = title;
    let activeCaption = caption;

    if (onResolveShareContext) {
      const resolved = await onResolveShareContext();
      if (resolved) {
        if (resolved.shareUrl && resolved.shareUrl !== activeShareUrl) {
          if (activeShareUrl && activeCaption.includes(activeShareUrl)) {
            activeCaption = activeCaption.split(activeShareUrl).join(resolved.shareUrl);
          }
          activeShareUrl = resolved.shareUrl;
        }
        if (resolved.ogImageUrl) activeOgImageUrl = resolved.ogImageUrl;
        if (resolved.title) activeTitle = resolved.title;
      }
    }

    return {
      title: activeTitle,
      caption: activeCaption,
      shareUrl: activeShareUrl,
      ogImageUrl: activeOgImageUrl,
      badgeLabel,
      tags,
      linkedinCert,
    };
  };

  const handlePlatformClick = async (platform: SocialPlatformId) => {
    const resolvedPayload = await resolveActiveSharePayload();
    const action = buildPlatformShareAction(platform, resolvedPayload);

    await copyToClipboard(action.copyText);

    if (onGetPngBlob && autoDownloadOnShare && platform !== "linkedin-cert") {
      const blob = await onGetPngBlob();
      if (blob) {
        triggerBlobDownload(blob);
      }
    }

    window.open(action.url, "_blank", "noopener,noreferrer");
    showToast(action.feedback);
  };

  const handleDeviceFileShare = async () => {
    if (!onGetPngBlob || typeof navigator === "undefined" || !navigator.share) return;
    try {
      const resolvedPayload = await resolveActiveSharePayload();
      const blob = await onGetPngBlob();
      if (!blob) return;
      const file = new File([blob], downloadFileName, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: resolvedPayload.title,
          text: resolvedPayload.caption,
          url: resolvedPayload.shareUrl,
          files: [file],
        });
        showToast("Shared customized pass image via device share sheet!");
      } else {
        await navigator.share({
          title: resolvedPayload.title,
          text: resolvedPayload.caption,
          url: resolvedPayload.shareUrl,
        });
        showToast("Opened device share sheet!");
      }
    } catch {
      // User dismissed share dialog
    }
  };

  const handleCopyCaption = async () => {
    const resolvedPayload = await resolveActiveSharePayload();
    const ok = await copyToClipboard(resolvedPayload.caption);
    showToast(ok ? "Custom caption & link copied to clipboard!" : "Select and copy the caption above.");
  };

  const handleCopyGitHub = async () => {
    const resolvedPayload = await resolveActiveSharePayload();
    const snippet = buildGitHubReadmeSnippet(resolvedPayload);
    const ok = await copyToClipboard(snippet);
    showToast(ok ? "GitHub README badge Markdown copied!" : "Unable to access clipboard.");
  };

  const platformButtons: Array<{
    id: SocialPlatformId;
    label: string;
    shortHint: string;
    icon: React.ReactNode;
    accentClass: string;
  }> = [
    {
      id: "linkedin",
      label: "LinkedIn Post",
      shortHint: "Pre-filled feed post",
      icon: <Share2 className="w-3.5 h-3.5" />,
      accentClass: "bg-[#084036] text-white hover:bg-[#0B5245] border-[#084036]",
    },
    ...(linkedinCert
      ? [
          {
            id: "linkedin-cert" as const,
            label: "Add to LinkedIn Profile",
            shortHint: "Licenses & Certifications",
            icon: <Award className="w-3.5 h-3.5" />,
            accentClass: "bg-[#8EF3B8] text-[#084036] hover:bg-[#76E9A6] border-[#68DA99]",
          },
        ]
      : []),
    {
      id: "x",
      label: "X / Twitter",
      shortHint: "Pre-filled post",
      icon: <Sparkles className="w-3.5 h-3.5" />,
      accentClass: "bg-white text-[#084036] hover:bg-[#F3F2E7] border-[#E6E8E0]",
    },
    {
      id: "devto",
      label: "DEV.to",
      shortHint: "Pre-filled Markdown",
      icon: <Code2 className="w-3.5 h-3.5" />,
      accentClass: "bg-white text-[#084036] hover:bg-[#F3F2E7] border-[#E6E8E0]",
    },
    {
      id: "hashnode",
      label: "Hashnode",
      shortHint: "Copy draft + open",
      icon: <BookOpen className="w-3.5 h-3.5" />,
      accentClass: "bg-white text-[#084036] hover:bg-[#F3F2E7] border-[#E6E8E0]",
    },
    {
      id: "github",
      label: "GitHub README",
      shortHint: "Copy badge + open",
      icon: <Code2 className="w-3.5 h-3.5" />,
      accentClass: "bg-white text-[#084036] hover:bg-[#F3F2E7] border-[#E6E8E0]",
    },
    {
      id: "notion",
      label: "Notion",
      shortHint: "Copy block + open",
      icon: <FileText className="w-3.5 h-3.5" />,
      accentClass: "bg-white text-[#084036] hover:bg-[#F3F2E7] border-[#E6E8E0]",
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      shortHint: "Direct message",
      icon: <MessageCircle className="w-3.5 h-3.5" />,
      accentClass: "bg-white text-[#084036] hover:bg-[#E7FCEB] border-[#E6E8E0]",
    },
  ];

  return (
    <div
      className={`rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] p-4 sm:p-5 space-y-3.5 no-print ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-[#084036] flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5 text-[#147A65]" />
            <span>{heading}</span>
          </h3>
          <p className="text-[11px] text-[#4B5B56] mt-0.5 leading-relaxed">{subtext}</p>
        </div>

        {feedback && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E7FCEB] border border-[#A7EBC0] text-[#084036] text-[11px] font-semibold">
            <Check className="w-3 h-3 text-[#147A65]" />
            <span>{feedback}</span>
          </span>
        )}
      </div>

      {/* Editable Pre-Filled Social Message */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="social-share-caption"
            className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5B56]"
          >
            Customized Post Caption (Editable)
          </label>
          <div className="flex items-center gap-2">
            {isCustomEdited && (
              <button
                type="button"
                onClick={() => {
                  setIsCustomEdited(false);
                  setCaption(defaultCaption);
                  showToast("Caption synced back to live details.");
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#147A65] hover:text-[#084036]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Sync Default</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyCaption}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E6E8E0] hover:border-[#084036]/40 text-[11px] font-medium text-[#084036] transition"
            >
              <Copy className="w-3 h-3" />
              <span>Copy Text</span>
            </button>
            <button
              type="button"
              onClick={handleCopyGitHub}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E6E8E0] hover:border-[#084036]/40 text-[11px] font-medium text-[#084036] transition"
            >
              <Code2 className="w-3 h-3" />
              <span>Copy GitHub Badge</span>
            </button>
          </div>
        </div>

        <textarea
          id="social-share-caption"
          rows={4}
          value={caption}
          onChange={(e) => {
            setIsCustomEdited(true);
            setCaption(e.target.value);
          }}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E8E0] focus:border-[#084036] focus:outline-none text-xs text-[#084036] leading-relaxed"
        />
      </div>

      {onGetPngBlob && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5B56]">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoDownloadOnShare}
              onChange={(e) => setAutoDownloadOnShare(e.target.checked)}
              className="rounded border-[#C8CFC2] text-[#084036] focus:ring-[#8EF3B8]"
            />
            <span>Also download PNG card when opening LinkedIn / X / Notion / GitHub (easy drag-and-drop)</span>
          </label>

          {canWebShareFiles && (
            <button
              type="button"
              onClick={handleDeviceFileShare}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7FCEB] hover:bg-[#8EF3B8] border border-[#A7EBC0] text-[#084036] font-semibold transition"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Native Image Share</span>
            </button>
          )}
        </div>
      )}

      {/* Platform Action Pills */}
      <div className="flex flex-wrap gap-2">
        {platformButtons.map((btn) => (
          <button
            key={btn.id}
            type="button"
            title={btn.shortHint}
            onClick={() => handlePlatformClick(btn.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition ${btn.accentClass}`}
          >
            {btn.icon}
            <span>{btn.label}</span>
          </button>
        ))}
      </div>

      {showOgPreview && ogImageUrl && (
        <div className="pt-2 border-t border-[#E6E8E0] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-4 rounded-xl overflow-hidden border border-[#E6E8E0] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ogImageUrl}
              alt={title}
              className="w-full h-auto aspect-[1200/630] object-cover block"
            />
          </div>
          <div className="sm:col-span-8 space-y-1 min-w-0">
            <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
              Social Link Meta-Image Preview
            </span>
            <p className="text-xs font-semibold text-[#084036] truncate">{title}</p>
            <p className="text-[11px] text-[#4B5B56] truncate">{shareUrl}</p>
            <p className="text-[10px] text-[#6D7D77]">
              LinkedIn, X, DEV.to, Slack &amp; WhatsApp render this custom visual ID Card preview automatically when you share your link.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
