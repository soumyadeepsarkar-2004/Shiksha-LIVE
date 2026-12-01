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

  const handleRevoke = async () => {
    if (!confirm(`Revoke certificate ${certCode}? This invalidates its public verification link.`)) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/certificates/${certId}`, { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleRevoke}
      disabled={loading}
      title={`Revoke ${certCode}`}
      className="text-red-400/80 hover:text-red-300 disabled:opacity-50 p-1 rounded"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
    </button>
  );
}
