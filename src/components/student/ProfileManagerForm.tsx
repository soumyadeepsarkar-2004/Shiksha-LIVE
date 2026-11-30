"use client";

/**
 * @module src/components/student/ProfileManagerForm.tsx
 * @description Client-side form for updating user profile legal name and password.
 */

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2, Lock, User } from "lucide-react";

interface ProfileManagerFormProps {
  initialFullName: string;
  email: string;
}

export default function ProfileManagerForm({
  initialFullName,
  email,
}: ProfileManagerFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialFullName);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (newPassword && newPassword !== confirmPassword) {
      setErrorMsg("New passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const payload: any = { fullName };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to update profile.");
      }

      setSuccessMsg("Profile credentials successfully updated!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center space-x-2 animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Full Name Field */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1.5">
          Full Legal Name <span className="text-slate-400 font-normal">(Printed on Certificates)</span>
        </label>
        <div className="relative">
          <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#E1E6EB] rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2] transition"
          />
        </div>
      </div>

      {/* Email Readonly Field */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1.5">
          Email Address <span className="text-slate-400 font-normal">(Account Identifier)</span>
        </label>
        <input
          type="email"
          disabled
          value={email}
          className="w-full px-4 py-2.5 bg-slate-100 border border-[#E1E6EB] rounded-xl text-xs text-slate-500 cursor-not-allowed"
        />
      </div>

      {/* Change Password Section */}
      <div className="pt-4 border-t border-slate-100 space-y-4">
        <div>
          <h3 className="text-xs font-bold text-slate-800">Change Password</h3>
          <p className="text-[11px] text-slate-500">
            Leave blank if you do not wish to change your password.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-white border border-[#E1E6EB] rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2] transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-white border border-[#E1E6EB] rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2] transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-white border border-[#E1E6EB] rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2] transition"
            />
          </div>
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0056D2] hover:bg-[#00419E] text-white font-bold text-xs shadow-sm transition disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Updating...</span>
            </>
          ) : (
            <span>Save Profile Changes</span>
          )}
        </button>
      </div>
    </form>
  );
}
