/**
 * @module src/components/certificate/CopyCertButton.tsx
 * @description One-click copy helper for certificate serial codes and verification URLs.
 */
"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function CopyCertButton({
  code,
  mode = "code",
}: {
  code: string;
  mode?: "code" | "url";
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const text = mode === "url" ? `${origin}/verify/${encodeURIComponent(code)}` : code;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={mode === "url" ? "Copy verification URL" : "Copy certificate serial ID"}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-full border border-[#E6E8E0] bg-[#FAFBF8] hover:bg-[#F3F2E7] text-[11px] font-semibold text-[#084036] transition"
    >
      {copied ? (
        <>
          <Check className="w-3 h-3 text-[#147A65]" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3 h-3 text-[#4B5B56]" />
          <span>{mode === "url" ? "Copy Verify Link" : "Copy ID"}</span>
        </>
      )}
    </button>
  );
}
