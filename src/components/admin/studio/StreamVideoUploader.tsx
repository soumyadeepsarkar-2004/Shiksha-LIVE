/**
 * @module src/components/admin/studio/StreamVideoUploader.tsx
 * @description Direct YouTube Video/Playlist Embedder, Private Vercel Blob MP4/WebM uploader,
 * and Cloudflare Stream / HTTPS video configurator for Admin Studio lessons.
 */
"use client";

import { useState } from "react";
import { put } from "@vercel/blob/client";
import {
  Video,
  Check,
  UploadCloud,
  Loader2,
  AlertCircle,
  Youtube,
  ListVideo,
  ShieldAlert,
} from "lucide-react";
import { buildHardenedYouTubeEmbedUrl, parseYouTubeSource } from "@/lib/youtube";

interface StreamVideoUploaderProps {
  value: string;
  onChange: (uid: string) => void;
}

type SourceTab = "youtube" | "upload" | "external";

export default function StreamVideoUploader({
  value,
  onChange,
}: StreamVideoUploaderProps) {
  const initialYt = parseYouTubeSource(value);
  const [activeTab, setActiveTab] = useState<SourceTab>(() => {
    if (initialYt) return "youtube";
    if (value && (value.startsWith("/api/media/blob") || value.startsWith("/uploads/"))) {
      return "upload";
    }
    if (value) return "external";
    return "youtube";
  });
  const [videoRef, setVideoRef] = useState(value || "");
  const [uploading, setUploading] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const parsedYt = parseYouTubeSource(videoRef);

  const handleApply = () => {
    setUploadError(null);
    const trimmed = videoRef.trim();
    if (!trimmed) {
      onChange("");
      return;
    }
    if (activeTab === "youtube") {
      const yt = parseYouTubeSource(trimmed);
      if (!yt) {
        setUploadError(
          "Please paste a valid YouTube video URL (youtube.com/watch?v=..., youtu.be/..., live/shorts) or Playlist URL (youtube.com/playlist?list=...)."
        );
        return;
      }
    }
    onChange(trimmed);
  };

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgressPct(0);
    setUploadError(null);

    try {
      const contentType = file.type || "video/mp4";
      const presignRes = await fetch("/api/admin/media/s3-presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType,
          folder: "videos",
        }),
      });
      const presignJson = await presignRes.json();
      if (!presignRes.ok || !presignJson.success) {
        throw new Error(presignJson.error?.message || "Failed to initialize video upload");
      }

      const { mode, method, uploadUrl, fileUrl, key, clientToken } = presignJson.data;
      let storedUrl = fileUrl;

      if (mode === "blob-client" && clientToken) {
        const blobResult = await put(key, file, {
          access: "private",
          token: clientToken,
          multipart: true,
          contentType,
          onUploadProgress: (evt) => {
            setProgressPct(Math.round(evt.percentage));
          },
        });
        storedUrl = `/api/media/blob?key=${encodeURIComponent(blobResult.pathname)}`;
      } else if (mode === "s3" || method === "PUT") {
        const putRes = await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": contentType },
          body: file,
        });
        if (!putRes.ok) throw new Error(`Video upload failed (${putRes.status})`);
      } else {
        const formData = new FormData();
        formData.append("file", file);
        const postRes = await fetch(uploadUrl, { method: "POST", body: formData });
        const postJson = await postRes.json();
        if (!postRes.ok || !postJson.success) {
          throw new Error(postJson.error?.message || "Local video upload failed");
        }
        if (postJson.data?.fileUrl) storedUrl = postJson.data.fileUrl;
      }

      setVideoRef(storedUrl);
      onChange(storedUrl);
    } catch (err: any) {
      setUploadError(err.message || "Video upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const isDirectVideo =
    videoRef.startsWith("/api/media/blob?") ||
    videoRef.startsWith("/uploads/") ||
    /\.(mp4|webm|mov)(\?.*)?$/i.test(videoRef);

  const previewEmbedSrc = parsedYt
    ? buildHardenedYouTubeEmbedUrl(parsedYt, {
        origin: typeof window !== "undefined" ? window.location.origin : undefined,
        controls: 1,
        enableJsApi: false,
      })
    : videoRef.startsWith("http")
      ? videoRef
      : `https://iframe.videodelivery.net/${videoRef}`;

  return (
    <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-4 space-y-3.5 text-[#084036]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2 text-xs font-semibold text-[#084036]">
          <Video className="w-4 h-4 text-[#147A65]" />
          <span>Lecture Video / Playlist Source</span>
        </div>

        <div className="inline-flex rounded-full bg-[#F3F2E7] border border-[#E6E8E0] p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("youtube")}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full transition ${
              activeTab === "youtube" ? "bg-[#084036] text-white" : "text-[#4B5B56] hover:text-[#084036]"
            }`}
          >
            <Youtube className="w-3 h-3" />
            <span>YouTube / Playlist</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("upload")}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full transition ${
              activeTab === "upload" ? "bg-[#084036] text-white" : "text-[#4B5B56] hover:text-[#084036]"
            }`}
          >
            <UploadCloud className="w-3 h-3" />
            <span>Upload MP4</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("external")}
            className={`px-3 py-1 rounded-full transition ${
              activeTab === "external" ? "bg-[#084036] text-white" : "text-[#4B5B56] hover:text-[#084036]"
            }`}
          >
            <span>Stream / HTTPS</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="flex items-center gap-2 text-[11px] text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-xl">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {activeTab === "upload" ? (
        <div className="space-y-2.5 bg-white border border-[#E6E8E0] rounded-xl p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#084036]">Upload Private Clip (Vercel Blob)</p>
              <p className="text-[10px] text-[#6D7D77]">
                Best for short course-only clips under Blob storage limits; use YouTube Embed for full long-form lectures.
              </p>
            </div>
            <label className="btn-mint inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] cursor-pointer shrink-0">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
              <span>{uploading ? `Uploading ${progressPct}%` : "Select Video"}</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleVideoFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
          {videoRef && (
            <p className="text-[10px] font-mono text-[#147A65] truncate">Active source: {videoRef}</p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <label className="block text-[11px] font-semibold text-[#4B5B56]">
            {activeTab === "youtube"
              ? "Paste YouTube Video URL, Live/Shorts Link, or Full Playlist URL"
              : "Private Blob/R2 Key, HTTPS MP4 URL, or Cloudflare Stream UID"}
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={videoRef}
              onChange={(e) => {
                setVideoRef(e.target.value);
                if (uploadError) setUploadError(null);
              }}
              placeholder={
                activeTab === "youtube"
                  ? "https://www.youtube.com/watch?v=... or https://www.youtube.com/playlist?list=PL..."
                  : "https://cdn.example.com/lecture.mp4 or Cloudflare Stream UID"
              }
              className="flex-1 px-3 py-2 glass-input rounded-xl text-xs font-mono"
            />
            <button
              type="button"
              onClick={handleApply}
              className="btn-forest px-4 py-2 text-xs space-x-1 shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Apply</span>
            </button>
          </div>

          {parsedYt && (
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#8EF3B8] text-[#084036] font-semibold">
                {parsedYt.playlistId ? <ListVideo className="w-3 h-3" /> : <Youtube className="w-3 h-3" />}
                <span>
                  {parsedYt.playlistId && parsedYt.videoId
                    ? `YouTube Video + Playlist (${parsedYt.videoId})`
                    : parsedYt.playlistId
                      ? `YouTube Playlist (${parsedYt.playlistId})`
                      : `YouTube Video (${parsedYt.videoId})`}
                </span>
              </span>
              <span className="text-[#4B5B56]">
                Served via privacy-enhanced <code className="font-mono">youtube-nocookie.com</code> + anti-copy LMS chrome.
              </span>
            </div>
          )}

          {activeTab === "youtube" && (
            <div className="flex items-start gap-2 rounded-xl bg-[#F3F2E7] border border-[#E6E8E0] p-2.5 text-[10px] text-[#4B5B56] leading-relaxed">
              <ShieldAlert className="w-3.5 h-3.5 text-[#147A65] shrink-0 mt-0.5" />
              <span>
                Long-form lectures &amp; playlists embed with right-click block, custom controls, and real watch-time gating at $0 storage cost. Public YouTube uploads remain accessible directly on YouTube; for private/DRM-locked paid videos, use Cloudflare Stream or private R2/Blob storage.
              </span>
            </div>
          )}
        </div>
      )}

      {videoRef && (
        <div className="pt-2 border-t border-[#E6E8E0]">
          <span className="text-[10px] font-semibold text-[#6D7D77] uppercase tracking-wider block mb-1.5">
            Player Preview
          </span>
          <div className="aspect-video bg-[#061F1A] border border-[#E6E8E0] rounded-xl overflow-hidden">
            {isDirectVideo ? (
              <video
                src={videoRef}
                controls
                controlsList="nodownload"
                className="w-full h-full object-contain"
              />
            ) : (
              <iframe
                src={previewEmbedSrc}
                className="w-full h-full border-0"
                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                allowFullScreen
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
