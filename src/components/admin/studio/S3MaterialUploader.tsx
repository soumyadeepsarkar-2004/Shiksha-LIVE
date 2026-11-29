/**
 * @module src/components/admin/studio/S3MaterialUploader.tsx
 * @description Encapsulates PDF handout attachments and presigned storage metadata.
 */
"use client";

import { useState } from "react";
import { FileText, Plus, Trash2, Download } from "lucide-react";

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

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim()) return;

    const newItem: MaterialItem = {
      fileName: fileName.trim(),
      fileUrl: fileUrl.trim() || `/materials/${fileName.trim()}`,
      fileSizeBytes: Math.round(fileSizeMb * 1024 * 1024),
      mimeType: "application/pdf",
    };

    onChange([...materials, newItem]);
    setFileName("");
    setFileUrl("");
  };

  const handleRemove = (index: number) => {
    const updated = materials.filter((_, idx) => idx !== index);
    onChange(updated);
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
        <FileText className="w-4 h-4 text-amber-600" />
        <span>Downloadable Study Notes & Handouts (PDF)</span>
      </div>

      {materials.length > 0 && (
        <div className="space-y-1.5">
          {materials.map((m, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg text-xs"
            >
              <div className="flex items-center space-x-2 truncate pr-2">
                <FileText className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span className="font-semibold text-slate-800 truncate">{m.fileName}</span>
                <span className="text-[10px] text-slate-400">
                  ({(m.fileSizeBytes / 1024 / 1024).toFixed(1)} MB)
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="text-red-500 hover:text-red-700 p-1 rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add New Attachment Form */}
      <div className="pt-2 border-t border-slate-200 space-y-2">
        <span className="text-[11px] font-bold text-slate-600 block">Add PDF Document</span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="e.g. Lecture_04_Formula_CheatSheet.pdf"
            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
          />
          <input
            type="text"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="File URL or S3 path (optional)"
            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
          />
        </div>
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-500 text-[11px]">Size (MB):</span>
            <input
              type="number"
              step="0.1"
              value={fileSizeMb}
              onChange={(e) => setFileSizeMb(parseFloat(e.target.value) || 1)}
              className="w-16 px-2 py-1 bg-white border border-slate-300 rounded text-xs"
            />
          </div>
          <button
            type="button"
            onClick={handleAddMaterial}
            className="inline-flex items-center space-x-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Attachment</span>
          </button>
        </div>
      </div>
    </div>
  );
}
