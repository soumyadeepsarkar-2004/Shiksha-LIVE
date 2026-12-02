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
    <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-4 space-y-3 text-[#084036]">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-xs font-semibold text-[#084036]">
          <FileText className="w-4 h-4 text-[#147A65]" />
          <span>Study Notes &amp; PDF Handouts</span>
        </div>
        <span className="text-[10px] text-[#4B5B56] font-mono">Cloud Vault</span>
      </div>

      {uploadError && (
        <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {materials.length > 0 && (
        <div className="space-y-1.5">
          {materials.map((m, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 bg-white border border-[#E6E8E0] rounded-xl text-xs"
            >
              <div className="flex items-center space-x-2 truncate pr-2">
                <FileText className="w-3.5 h-3.5 text-[#147A65] flex-shrink-0" />
                <span className="font-semibold text-[#084036] truncate">{m.fileName}</span>
                <span className="text-[10px] text-[#6D7D77] shrink-0">
                  ({(m.fileSizeBytes / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="text-red-600 hover:bg-red-50 p-1 rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Direct Presigned File Upload */}
      <label className="flex flex-col items-center justify-center p-4 border border-dashed border-[#084036]/30 hover:border-[#084036] bg-white rounded-xl cursor-pointer transition text-center space-y-1">
        {uploading ? (
          <>
            <Loader2 className="w-5 h-5 text-[#147A65] animate-spin" />
            <span className="text-xs font-semibold text-[#084036]">Uploading asset securely...</span>
          </>
        ) : (
          <>
            <UploadCloud className="w-5 h-5 text-[#084036]" />
            <span className="text-xs font-semibold text-[#084036]">Click to upload PDF, slide deck, or worksheet</span>
            <span className="text-[10px] text-[#6D7D77]">Up to 25 MB • Secure presigned cloud storage</span>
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
      <div className="pt-2 border-t border-[#E6E8E0] space-y-2">
        <span className="text-[11px] font-semibold text-[#4B5B56] block">Or Attach External CDN Link</span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="e.g. Module_01_Notes.pdf"
            className="px-2.5 py-1.5 glass-input rounded-lg text-xs"
          />
          <input
            type="url"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="https://cdn.example.com/notes.pdf"
            className="px-2.5 py-1.5 glass-input rounded-lg text-xs"
          />
        </div>
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-[#6D7D77] text-[11px]">Size (MB):</span>
            <input
              type="number"
              step="0.1"
              value={fileSizeMb}
              onChange={(e) => setFileSizeMb(parseFloat(e.target.value) || 1)}
              className="w-16 px-2 py-1 glass-input rounded text-xs"
            />
          </div>
          <button
            type="button"
            onClick={handleAddManualMaterial}
            className="btn-forest space-x-1 px-3.5 py-1.5 text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Attach Link</span>
          </button>
        </div>
      </div>
    </div>
  );
}
