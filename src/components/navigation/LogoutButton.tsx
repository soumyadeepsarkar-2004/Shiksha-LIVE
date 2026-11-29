"use client";

/**
 * @module src/components/navigation/LogoutButton.tsx
 * @description Production client logout component that securely signs out, revokes cookies, and redirects.
 */

import React, { useState } from "react";
import { LogOut, Loader2 } from "lucide-react";

interface LogoutButtonProps {
  variant?: "icon" | "button" | "menu-item";
  className?: string;
  redirectTo?: string;
}

export default function LogoutButton({
  variant = "icon",
  className = "",
  redirectTo = "/logout",
}: LogoutButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    } catch {
      // Proceed to client redirect regardless of fetch outcome
    } finally {
      window.location.href = redirectTo;
    }
  };

  if (variant === "button") {
    return (
      <button
        onClick={handleLogout}
        disabled={loading}
        className={`inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition disabled:opacity-50 ${className}`}
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
        ) : (
          <LogOut className="w-3.5 h-3.5" />
        )}
        <span>{loading ? "Signing out..." : "Sign Out"}</span>
      </button>
    );
  }

  if (variant === "menu-item") {
    return (
      <button
        onClick={handleLogout}
        disabled={loading}
        className={`w-full flex items-center space-x-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 rounded-md transition text-left disabled:opacity-50 ${className}`}
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
        ) : (
          <LogOut className="w-3.5 h-3.5" />
        )}
        <span>{loading ? "Signing out..." : "Log Out"}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      title="Sign Out"
      aria-label="Sign Out"
      className={`p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition disabled:opacity-50 ${className}`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
      ) : (
        <LogOut className="w-4 h-4" />
      )}
    </button>
  );
}
