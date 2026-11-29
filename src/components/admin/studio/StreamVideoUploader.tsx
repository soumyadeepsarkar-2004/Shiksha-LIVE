/**
 * @module src/components/admin/studio/StreamVideoUploader.tsx
 * @description Cloudflare Stream video UID configuration and preview player test.
 */
"use client";

import { useState } from "react";
import { Video, Check, ExternalLink } from "lucide-react";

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
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
        <Video className="w-4 h-4 text-teal-600" />
        <span>Cloudflare Stream Video Integration</span>
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          Stream Video UID / Asset ID
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            value={streamUid}
            onChange={(e) => setStreamUid(e.target.value)}
            placeholder="e.g. ea95132c15732412d22c147645f27a3c"
            className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          <button
            type="button"
            onClick={handleApply}
            className="px-3 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Set UID</span>
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-1">
          Enter direct Cloudflare Stream UID. Playback tokens are minted with 2-hour RS256 expiration.
        </p>
      </div>

      {streamUid && (
        <div className="pt-2 border-t border-slate-200">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
            Player Preview Test
          </span>
          <div className="aspect-video bg-black rounded-lg overflow-hidden">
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
