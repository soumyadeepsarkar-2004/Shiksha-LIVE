/**
 * @module src/components/student/CopyProfileLinkButton.tsx
 * @description Copies the scholar's shareable public profile URL cleanly to the clipboard.
 */
"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

export default function CopyProfileLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      await navigator.clipboard.writeText(`${origin}${path}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#8EF3B8] hover:bg-[#74E9A5] text-[#084036] text-xs font-semibold transition shadow-sm"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#084036]" />
          <span>Link Copied!</span>
        </>
      ) : (
        <>
          <Share2 className="w-3.5 h-3.5" />
          <span>Share Public Profile</span>
        </>
      )}
    </button>
  );
}
