/**
 * @module src/components/admin/studio/S3MaterialUploader.tsx
 * @description Real S3/R2 & local presigned document uploader for study notes and PDF handouts.
 */
"use client";

import { useState } from "react";
import { put } from "@vercel/blob/client";
import { FileText, Plus, Trash2, UploadCloud, Loader2, AlertCircle } from "lucide-react";

interface MaterialItem {
  id?: string;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number;
  mimeType: string;
}

interface S3MaterialUploaderProps {
  materials: MaterialItem[];
  onChange: (items: MaterialItem[]) => void;
}

export default function S3MaterialUploader({
  materials,
  onChange,
}: S3MaterialUploaderProps) {
  const [fileName, setFileName] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileSizeMb, setFileSizeMb] = useState(1.5);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      const contentType = file.type || "application/pdf";
      const presignRes = await fetch("/api/admin/media/s3-presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType,
          folder: "materials",
        }),
      });

      const presignJson = await presignRes.json();
      if (!presignRes.ok || !presignJson.success) {
        throw new Error(presignJson.error?.message || "Failed to initialize upload");
      }

      const { mode, method, uploadUrl, fileUrl: resolvedUrl, key, clientToken } = presignJson.data;

      let resolvedFileUrl = resolvedUrl;

      if (mode === "blob-client" && clientToken) {
        const blobResult = await put(key, file, {
          access: "private",
          token: clientToken,
          multipart: true,
          contentType,
        });
        resolvedFileUrl = `/api/media/blob?key=${encodeURIComponent(blobResult.pathname)}`;
      } else if (mode === "s3" || method === "PUT") {
        const putRes = await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": contentType },
          body: file,
        });
        if (!putRes.ok) {
          throw new Error(`Object storage upload failed (${putRes.status})`);
        }
      } else {
        const formData = new FormData();
        formData.append("file", file);
        const postRes = await fetch(uploadUrl, {
          method: "POST",
          body: formData,
        });
        const postJson = await postRes.json();
        if (!postRes.ok || !postJson.success) {
          throw new Error(postJson.error?.message || "Media upload failed");
        }
        if (postJson.data?.fileUrl) {
          resolvedFileUrl = postJson.data.fileUrl;
        }
      }

      const newItem: MaterialItem = {
        fileName: file.name,
        fileUrl: resolvedFileUrl,
        fileSizeBytes: file.size,
        mimeType: contentType,
      };
      onChange([...materials, newItem]);
    } catch (err: any) {
      setUploadError(err.message || "File upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddManualMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim() || !fileUrl.trim()) return;

    const newItem: MaterialItem = {
      fileName: fileName.trim(),
      fileUrl: fileUrl.trim(),
      fileSizeBytes: Math.round(fileSizeMb * 1024 * 1024),
      mimeType: "application/pdf",
    };

    onChange([...materials, newItem]);
    setFileName("");
    setFileUrl("");
  };

  const handleRemove = (index: number) => {
    onChange(materials.filter((_, idx) => idx !== index));
  };

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-3 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-xs font-bold text-white">
          <FileText className="w-4 h-4 text-sky-400" />
          <span>Study Notes &amp; PDF Handouts</span>
        </div>
        <span className="text-[10px] text-sky-300/80 font-mono">S3 / R2 &amp; Local Vault</span>
      </div>

      {uploadError && (
        <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-[11px] flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {materials.length > 0 && (
        <div className="space-y-1.5">
          {materials.map((m, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 bg-[#050B1E]/80 border border-white/10 rounded-xl text-xs"
            >
              <div className="flex items-center space-x-2 truncate pr-2">
                <FileText className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                <span className="font-semibold text-white truncate">{m.fileName}</span>
                <span className="text-[10px] text-slate-400 shrink-0">
                  ({(m.fileSizeBytes / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="text-red-400 hover:text-red-300 p-1 rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Direct Presigned File Upload */}
      <label className="flex flex-col items-center justify-center p-4 border border-dashed border-sky-400/30 hover:border-sky-400/60 bg-sky-500/[0.04] rounded-xl cursor-pointer transition text-center space-y-1">
        {uploading ? (
          <>
            <Loader2 className="w-5 h-5 text-sky-400 animate-spin" />
            <span className="text-xs font-semibold text-sky-300">Uploading asset securely...</span>
          </>
        ) : (
          <>
            <UploadCloud className="w-5 h-5 text-sky-400" />
            <span className="text-xs font-semibold text-white">Click to upload PDF, slide deck, or worksheet</span>
            <span className="text-[10px] text-slate-400">Up to 25 MB • Presigned S3/R2 or verified local storage</span>
          </>
        )}
        <input
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.pptx,.txt"
          onChange={handleFileUpload}
          disabled={uploading}
          className="hidden"
        />
      </label>

      {/* Optional External CDN Link Attachment */}
      <div className="pt-2 border-t border-white/10 space-y-2">
        <span className="text-[11px] font-bold text-slate-300 block">Or Attach External CDN Link</span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="e.g. Module_01_Notes.pdf"
            className="px-2.5 py-1.5 bg-[#050B1E] border border-white/15 rounded-lg text-xs text-white placeholder-slate-500"
          />
          <input
            type="url"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="https://cdn.example.com/notes.pdf"
            className="px-2.5 py-1.5 bg-[#050B1E] border border-white/15 rounded-lg text-xs text-white placeholder-slate-500"
          />
        </div>
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400 text-[11px]">Size (MB):</span>
            <input
              type="number"
              step="0.1"
              value={fileSizeMb}
              onChange={(e) => setFileSizeMb(parseFloat(e.target.value) || 1)}
              className="w-16 px-2 py-1 bg-[#050B1E] border border-white/15 rounded text-xs text-white"
            />
          </div>
          <button
            type="button"
            onClick={handleAddManualMaterial}
            className="inline-flex items-center space-x-1 px-3 py-1.5 bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs rounded-lg transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Attach Link</span>
          </button>
        </div>
      </div>
    </div>
  );
}
