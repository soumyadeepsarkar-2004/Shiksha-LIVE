"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight, Search } from "lucide-react";

export default function VerifyLookupForm() {
  const [certCode, setCertCode] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = certCode.trim().toUpperCase();
    if (!cleaned) {
      setError("Please enter a Certificate ID (e.g. SL-2026-A2ED-B626).");
      return;
    }
    setError("");
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor="cert-id-input" className="block text-xs font-semibold text-[#084036]">
        Enter Certificate Serial ID
      </label>
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1 flex items-center bg-[#FAFBF8] border border-[#E6E8E0] focus-within:border-[#084036] focus-within:ring-2 focus-within:ring-[#8EF3B8]/50 rounded-full px-4 py-2.5 transition">
          <Search className="w-4 h-4 text-[#6D7D77] shrink-0 mr-2.5" />
          <input
            id="cert-id-input"
            type="text"
            value={certCode}
            onChange={(e) => {
              setCertCode(e.target.value);
              if (error) setError("");
            }}
            placeholder="SL-2026-XXXX-XXXX"
            className="w-full bg-transparent text-sm font-mono uppercase text-[#084036] placeholder:text-[#6D7D77] focus:outline-none"
          />
        </div>
        <button type="submit" className="btn-forest px-6 py-3 text-xs sm:text-sm gap-2 shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#8EF3B8]" />
          <span>Verify Now</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </form>
  );
}
