/**
 * @module src/components/admin/studio/CourseCoverField.tsx
 * @description Reusable course cover / banner uploader with custom PNG/JPG/WEBP upload,
 * image URL input, YouTube thumbnail auto-extraction, and live cover preview.
 */
"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, RotateCcw, Youtube } from "lucide-react";
import {
  extractYouTubeThumbnailUrl,
  resolveCourseCoverUrl,
} from "@/lib/course-cover";

interface CourseCoverFieldProps {
  value: string;
  onChange: (nextUrl: string) => void;
  title?: string;
  batchTag?: string;
  durationLabel?: string;
  deliveryMode?: string;
  pricePaise?: number;
  youtubeVideoUrls?: Array<string | null | undefined>;
}

export default function CourseCoverField({
  value,
  onChange,
  title,
  batchTag,
  durationLabel,
  deliveryMode,
  pricePaise,
  youtubeVideoUrls = [],
}: CourseCoverFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [ytInput, setYtInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [helperMsg, setHelperMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const firstCurriculumYtThumb = youtubeVideoUrls
    .map((u) => extractYouTubeThumbnailUrl(u))
    .find(Boolean);

  const previewUrl = resolveCourseCoverUrl({
    title: title?.trim() || "SikshaLive Cohort Program",
    batchTag: batchTag?.trim() || "LAKSHYA 2026",
    durationLabel,
    deliveryMode,
    pricePaise: pricePaise ?? 0,
    thumbnailUrl: value || null,
    youtubeVideoUrls,
  });

  const isCustom = Boolean(value.trim());
  const isYtUrl = Boolean(value.trim() && value.includes("img.youtube.com/vi/"));

  const handleFileUpload = async (file: File) => {
    setErrorMsg(null);
    setHelperMsg(null);
    if (!/\.(png|jpe?g|webp)$/i.test(file.name)) {
      setErrorMsg("Please choose a PNG, JPG, or WEBP cover image.");
      return;
    }

    setUploading(true);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 64);
      const key = `thumbnails/${Date.now()}-${safeName}`;
      const res = await fetch(`/api/admin/media/upload?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: {
          "Content-Type": file.type || "image/png",
        },
        body: file,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json?.data?.fileUrl) {
        setErrorMsg(json?.error?.message || "Cover upload failed.");
        return;
      }
      onChange(json.data.fileUrl);
      setHelperMsg("Custom cover uploaded cleanly.");
    } catch {
      setErrorMsg("Network error while uploading cover image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleExtractYouTube = () => {
    setErrorMsg(null);
    setHelperMsg(null);
    const thumb = extractYouTubeThumbnailUrl(ytInput);
    if (!thumb) {
      setErrorMsg(
        "Enter a valid YouTube video URL or 11-character video ID (playlist-only links have no single video cover)."
      );
      return;
    }
    onChange(thumb);
    setHelperMsg("YouTube video thumbnail applied cleanly.");
  };

  return (
    <div className="space-y-3 p-4 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#084036] uppercase tracking-wider">
            Course Cover / Banner Image
          </label>
          <p className="text-[11px] text-[#6D7D77]">
            Upload a custom banner, extract a YouTube video thumbnail, or leave blank for automatic fallback.
          </p>
        </div>
        {isCustom && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setErrorMsg(null);
              setHelperMsg("Reset to automatic cover fallback.");
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E6E8E0] text-[11px] font-medium text-[#4B5B56] hover:text-[#084036] hover:border-[#084036]/40 transition"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Auto</span>
          </button>
        )}
      </div>

      {/* Live Preview + Upload/Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-5">
          <div className="relative h-32 w-full rounded-xl overflow-hidden bg-[#E7EFEA] border border-[#E6E8E0]">
            <img
              src={previewUrl}
              alt={title || "Course cover preview"}
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-white/95 text-[#084036] text-[10px] font-semibold shadow-xs">
              {isYtUrl
                ? "YouTube Thumbnail"
                : isCustom
                  ? "Custom Cover"
                  : firstCurriculumYtThumb
                    ? "Auto (Course YouTube)"
                    : "Auto Branded Cover"}
            </span>
          </div>
        </div>

        <div className="sm:col-span-7 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFileUpload(file);
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#084036] hover:bg-[#052E27] text-[#8EF3B8] text-xs font-semibold transition disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Upload Cover Image"}</span>
            </button>

            {firstCurriculumYtThumb && (
              <button
                type="button"
                onClick={() => {
                  onChange(firstCurriculumYtThumb);
                  setErrorMsg(null);
                  setHelperMsg("Applied thumbnail from first YouTube video lesson.");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6E8E0] hover:border-[#084036]/40 text-[#084036] text-xs font-semibold transition"
              >
                <Youtube className="w-3.5 h-3.5 text-red-600" />
                <span>Use Course YouTube Thumbnail</span>
              </button>
            )}
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => {
              const next = e.target.value;
              const autoYt = extractYouTubeThumbnailUrl(next);
              onChange(autoYt || next);
              setErrorMsg(null);
              if (autoYt) {
                setHelperMsg("Converted pasted YouTube link into its HD thumbnail.");
              }
            }}
            placeholder="Custom image URL (/api/media/blob?..., https://...) or paste YouTube link"
            className="block w-full px-3.5 py-2 glass-input rounded-xl text-xs"
          />

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={ytInput}
              onChange={(e) => setYtInput(e.target.value)}
              placeholder="Or extract from any YouTube video URL / ID"
              className="flex-1 px-3 py-1.5 glass-input rounded-xl text-xs"
            />
            <button
              type="button"
              onClick={handleExtractYouTube}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#E6E8E0] hover:border-[#084036]/40 text-xs font-semibold text-[#084036] whitespace-nowrap transition"
            >
              <Youtube className="w-3.5 h-3.5 text-red-600" />
              <span>Fetch YT</span>
            </button>
          </div>
        </div>
      </div>

      {errorMsg && <p className="text-[11px] font-medium text-red-700">{errorMsg}</p>}
      {!errorMsg && helperMsg && (
        <p className="text-[11px] font-medium text-[#147A65]">{helperMsg}</p>
      )}
    </div>
  );
}
