/**
 * @module src/components/student/CopyProfileLinkButton.tsx
 * @description Copies the scholar's shareable public profile URL cleanly to the clipboard.
 */
"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

export default function CopyProfileLinkButton({
  path,
  label = "Share Public Profile",
  copiedLabel = "Link Copied!",
}: {
  path: string;
  label?: string;
  copiedLabel?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const fullUrl = path.startsWith("http") ? path : `${origin}${path}`;

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ url: fullUrl, title: "SikshaLive" });
        return;
      }
    } catch (shareErr: any) {
      if (shareErr?.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const input = document.createElement("textarea");
        input.value = fullUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#8EF3B8] hover:bg-[#74E9A5] text-[#084036] text-xs font-semibold transition shadow-sm"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#084036]" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Share2 className="w-3.5 h-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
