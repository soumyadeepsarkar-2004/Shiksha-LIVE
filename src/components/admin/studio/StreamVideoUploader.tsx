/**
 * @module src/components/admin/studio/StreamVideoUploader.tsx
 * @description Direct Private Vercel Blob MP4/WebM uploader + external video/Cloudflare Stream URL configurator.
 */
"use client";

import { useState } from "react";
import { put } from "@vercel/blob/client";
import { Video, Check, UploadCloud, Loader2, AlertCircle } from "lucide-react";

interface StreamVideoUploaderProps {
  value: string;
  onChange: (uid: string) => void;
}

export default function StreamVideoUploader({
  value,
  onChange,
}: StreamVideoUploaderProps) {
  const [videoRef, setVideoRef] = useState(value || "");
  const [uploading, setUploading] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleApply = () => {
    onChange(videoRef.trim());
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

  return (
    <div className="glass-card rounded-2xl p-4 space-y-3 text-white">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2 text-xs font-bold text-white">
          <Video className="w-4 h-4 text-teal-400" />
          <span>Private Video Upload / Embed Source</span>
        </div>

        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600/30 hover:bg-teal-600/45 border border-teal-400/30 text-[11px] font-bold text-teal-200 cursor-pointer transition">
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
          <span>{uploading ? `Uploading ${progressPct}%` : "Upload MP4/WebM"}</span>
          <input
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={handleVideoFileUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {uploadError && (
        <div className="flex items-center gap-2 text-[11px] text-red-300 bg-red-500/15 border border-red-400/25 px-3 py-2 rounded-xl">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      <div>
        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
          Private Blob Key, HTTPS Video URL, or Stream Asset ID
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={videoRef}
            onChange={(e) => setVideoRef(e.target.value)}
            placeholder="Upload MP4 above or paste HTTPS MP4 / Cloudflare Stream ID"
            className="flex-1 px-3 py-2 glass-input rounded-xl text-xs font-mono"
          />
          <button
            type="button"
            onClick={handleApply}
            className="px-3.5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1 shrink-0"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply</span>
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-1.5">
          Uploaded lecture videos go into Private Vercel Blob storage and stream only to enrolled learners.
        </p>
      </div>

      {videoRef && (
        <div className="pt-2 border-t border-white/10">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
            Player Preview
          </span>
          <div className="aspect-video bg-black border border-white/10 rounded-xl overflow-hidden">
            {isDirectVideo ? (
              <video
                src={videoRef}
                controls
                controlsList="nodownload"
                className="w-full h-full object-contain"
              />
            ) : (
              <iframe
                src={
                  videoRef.startsWith("http")
                    ? videoRef
                    : `https://iframe.videodelivery.net/${videoRef}`
                }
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
