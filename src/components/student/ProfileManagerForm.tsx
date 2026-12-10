"use client";

/**
 * @module src/components/student/ProfileManagerForm.tsx
 * @description Client-side form for updating user profile legal name and password.
 */

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2, User } from "lucide-react";
import PasswordInput from "@/components/auth/PasswordInput";

interface ProfileManagerFormProps {
  initialFullName: string;
  email: string;
  initialHeadline?: string | null;
  initialBio?: string | null;
  initialIsPublicProfile?: boolean;
}

export default function ProfileManagerForm({
  initialFullName,
  email,
  initialHeadline = "",
  initialBio = "",
  initialIsPublicProfile = true,
}: ProfileManagerFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialFullName);
  const [headline, setHeadline] = useState(initialHeadline || "");
  const [bio, setBio] = useState(initialBio || "");
  const [isPublicProfile, setIsPublicProfile] = useState(initialIsPublicProfile);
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
      const payload: any = { fullName, headline, bio, isPublicProfile };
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
        <div className="p-3 bg-[#E7FCEB] border border-[#A7EBC0] text-[#084036] rounded-xl text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-[#147A65] shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Full Name Field */}
      <div>
        <label className="block text-xs font-semibold text-[#084036] mb-1.5">
          Full Legal Name <span className="text-[#6D7D77] font-normal">(Printed on Certificates)</span>
        </label>
        <div className="relative">
          <User className="w-4 h-4 text-[#6D7D77] absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 glass-input rounded-xl text-base sm:text-xs"
          />
        </div>
      </div>

      {/* Email Readonly Field */}
      <div>
        <label className="block text-xs font-semibold text-[#084036] mb-1.5">
          Email Address <span className="text-[#6D7D77] font-normal">(Account Identifier)</span>
        </label>
        <input
          type="email"
          disabled
          value={email}
          className="w-full px-4 py-2.5 bg-[#F3F2E7] border border-[#E6E8E0] rounded-xl text-xs text-[#6D7D77] cursor-not-allowed"
        />
      </div>

      {/* Public Scholar Showcase Details */}
      <div className="pt-4 border-t border-[#E6E8E0] space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#084036] mb-1.5">
            Academic Headline / Target Track
          </label>
          <input
            type="text"
            maxLength={120}
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="e.g. Full-Stack Engineering & Cohort 2026 Scholar"
            className="w-full px-4 py-2.5 glass-input rounded-xl text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#084036] mb-1.5">
            Public Bio <span className="text-[#6D7D77] font-normal">(Shown on your shareable Scholar Profile)</span>
          </label>
          <textarea
            rows={3}
            maxLength={600}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your learning goals, achievements, or subjects..."
            className="w-full px-4 py-2.5 glass-input rounded-xl text-xs"
          />
        </div>

        <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAFBF8] border border-[#E6E8E0] cursor-pointer">
          <div>
            <span className="text-xs font-semibold text-[#084036] block">Enable Public Shareable Profile</span>
            <span className="text-[11px] text-[#4B5B56]">
              Allow anyone with your link to view your earned badges, bio, and verified certificates (email stays private).
            </span>
          </div>
          <input
            type="checkbox"
            checked={isPublicProfile}
            onChange={(e) => setIsPublicProfile(e.target.checked)}
            className="w-4 h-4 accent-[#084036] shrink-0"
          />
        </label>
      </div>

      {/* Change Password Section */}
      <div className="pt-4 border-t border-[#E6E8E0] space-y-4">
        <div>
          <h3 className="text-xs font-semibold text-[#084036]">Change Password</h3>
          <p className="text-[11px] text-[#6D7D77]">
            Leave blank if you do not wish to change your password.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="profile-current-password" className="block text-[11px] font-semibold text-[#4B5B56] mb-1">
              Current Password
            </label>
            <PasswordInput
              id="profile-current-password"
              required={false}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 block w-full pl-3 pr-10 py-2 glass-input rounded-xl text-base sm:text-xs"
            />
          </div>

          <div>
            <label htmlFor="profile-new-password" className="block text-[11px] font-semibold text-[#4B5B56] mb-1">
              New Password
            </label>
            <PasswordInput
              id="profile-new-password"
              required={false}
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 block w-full pl-3 pr-10 py-2 glass-input rounded-xl text-base sm:text-xs"
            />
          </div>

          <div>
            <label htmlFor="profile-confirm-password" className="block text-[11px] font-semibold text-[#4B5B56] mb-1">
              Confirm New Password
            </label>
            <PasswordInput
              id="profile-confirm-password"
              required={false}
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 block w-full pl-3 pr-10 py-2 glass-input rounded-xl text-base sm:text-xs"
            />
          </div>
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="btn-forest gap-2 px-6 py-2.5 text-xs disabled:opacity-50"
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
