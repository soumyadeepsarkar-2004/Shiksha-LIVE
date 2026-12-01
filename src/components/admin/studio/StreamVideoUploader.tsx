/**
 * @module src/components/admin/studio/StreamVideoUploader.tsx
 * @description Cloudflare Stream video UID configuration and preview player in frosted glass design.
 */
"use client";

import { useState } from "react";
import { Video, Check } from "lucide-react";

interface StreamVideoUploaderProps {
  value: string;
  onChange: (uid: string) => void;
}

export default function StreamVideoUploader({
  value,
  onChange,
}: StreamVideoUploaderProps) {
  const [streamUid, setStreamUid] = useState(value || "");

  const handleApply = () => {
    onChange(streamUid.trim());
  };

  return (
    <div className="glass-card rounded-2xl p-4 space-y-3 text-white">
      <div className="flex items-center space-x-2 text-xs font-bold text-white">
        <Video className="w-4 h-4 text-teal-400" />
        <span>Cloudflare Stream Video Integration</span>
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
          Stream Video UID / Asset ID
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={streamUid}
            onChange={(e) => setStreamUid(e.target.value)}
            placeholder="e.g. ea95132c15732412d22c147645f27a3c"
            className="flex-1 px-3 py-2 glass-input rounded-xl text-xs font-mono"
          />
          <button
            type="button"
            onClick={handleApply}
            className="px-3.5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1 shrink-0"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Set UID</span>
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-1.5">
          Playback tokens are automatically signed with 2-hour RS256 expiration when signing keys are configured.
        </p>
      </div>

      {streamUid && (
        <div className="pt-2 border-t border-white/10">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
            Player Preview Test
          </span>
          <div className="aspect-video bg-black border border-white/10 rounded-xl overflow-hidden">
            <iframe
              src={`https://iframe.videodelivery.net/${streamUid}`}
              className="w-full h-full border-0"
              allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}
