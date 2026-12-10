/**
 * @module src/components/admin/RevokeCertButton.tsx
 * @description Client button allowing Admin Studio to revoke an issued certificate safely.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";

export default function RevokeCertButton({
  certId,
  certCode,
}: {
  certId: string;
  certCode: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleRevoke = async () => {
    if (!confirm(`Revoke certificate ${certCode}? This invalidates its public verification link.`)) {
      return;
    }
    setLoading(true);
    setFailed(false);
    try {
      const res = await fetch(`/api/admin/certificates/${certId}`, { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleRevoke}
      disabled={loading}
      title={failed ? "Failed to revoke — retry" : `Revoke ${certCode}`}
      className={`p-1 rounded transition disabled:opacity-50 ${
        failed ? "text-red-700 bg-red-100" : "text-red-600 hover:bg-red-50"
      }`}
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
    </button>
  );
}
