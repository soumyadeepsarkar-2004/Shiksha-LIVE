/**
 * @module src/components/admin/CouponManagerPanel.tsx
 * @description Admin CRUD panel for creating, toggling, and deleting promo codes inside Operations.
 */
"use client";

import { useState, useEffect, useCallback } from "react";
import { Tag, Plus, Trash2, Power, Loader2, Copy, Check } from "lucide-react";

interface CourseOption {
  id: string;
  title: string;
  batchTag: string;
  pricePaise: number;
}

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  maxRedemptions: number | null;
  redeemedCount: number;
  courseId: string | null;
  isActive: boolean;
  expiresAt: string | null;
  course: { id: string; title: string; batchTag: string } | null;
}

export default function CouponManagerPanel({
  onBanner,
}: {
  onBanner: (msg: string | null) => void;
}) {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FIXED_PAISE">("PERCENT");
  const [rawAmount, setRawAmount] = useState("20");
  const [maxRedemptions, setMaxRedemptions] = useState("");
  const [courseId, setCourseId] = useState("");
  const [expiresDate, setExpiresDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/coupons");
      if (res.ok) {
        const json = await res.json();
        setCoupons(json.data?.coupons || []);
        setCourses(json.data?.courses || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    onBanner(null);

    const parsedNum = Number(rawAmount);
    if (!Number.isFinite(parsedNum) || parsedNum <= 0) {
      setFormError("Discount amount must be greater than zero");
      return;
    }

    const discountValue =
      discountType === "PERCENT" ? Math.round(parsedNum) : Math.round(parsedNum * 100);

    setSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          description: description.trim() || null,
          discountType,
          discountValue,
          maxRedemptions: maxRedemptions.trim() ? Number(maxRedemptions) : null,
          courseId: courseId || null,
          expiresAt: expiresDate ? new Date(`${expiresDate}T23:59:59Z`).toISOString() : null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Unable to create coupon");
      }

      setCode("");
      setDescription("");
      setMaxRedemptions("");
      setExpiresDate("");
      onBanner(`Promo code ${json.data.coupon.code} created and active.`);
      await fetchCoupons();
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (coupon: CouponRow) => {
    onBanner(null);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
      });
      if (res.ok) {
        onBanner(`Coupon ${coupon.code} ${!coupon.isActive ? "activated" : "paused"}.`);
        await fetchCoupons();
      } else {
        const json = await res.json().catch(() => null);
        onBanner(`Error updating ${coupon.code}: ${json?.error?.message || "request failed"}`);
      }
    } catch {
      onBanner(`Error updating ${coupon.code}: network unavailable.`);
    }
  };

  const handleDelete = async (coupon: CouponRow) => {
    if (!confirm(`Delete promo code ${coupon.code}? Existing completed orders stay recorded.`)) {
      return;
    }
    onBanner(null);
    try {
      const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(coupon.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onBanner(`Coupon ${coupon.code} deleted.`);
        await fetchCoupons();
      } else {
        const json = await res.json().catch(() => null);
        onBanner(`Error deleting ${coupon.code}: ${json?.error?.message || "request failed"}`);
      }
    } catch {
      onBanner(`Error deleting ${coupon.code}: network unavailable.`);
    }
  };

  const handleCopyCode = async (coupon: CouponRow) => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopiedId(coupon.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="bg-white border border-[#E6E8E0] rounded-3xl p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#084036]">
          <Tag className="w-4 h-4 text-[#147A65]" />
          <span>Create Cohort Promo / Scholarship Code</span>
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-[#084036] mb-1">Promo Code</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="LAUNCH25"
              className="w-full glass-input px-3.5 py-2 rounded-xl uppercase font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#084036] mb-1">Discount Type</label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as "PERCENT" | "FIXED_PAISE")}
              className="w-full glass-input px-3.5 py-2 rounded-xl"
            >
              <option value="PERCENT">Percentage Off (%)</option>
              <option value="FIXED_PAISE">Flat Discount (₹ INR)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#084036] mb-1">
              {discountType === "PERCENT" ? "Percent (1–100)" : "Amount Off (₹)"}
            </label>
            <input
              type="number"
              required
              min={1}
              max={discountType === "PERCENT" ? 100 : 500000}
              value={rawAmount}
              onChange={(e) => setRawAmount(e.target.value)}
              className="w-full glass-input px-3.5 py-2 rounded-xl"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#084036] mb-1">Course Scope</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full glass-input px-3.5 py-2 rounded-xl"
            >
              <option value="">All Paid Cohorts (Sitewide)</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.batchTag} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#084036] mb-1">
              Max Uses <span className="font-normal text-[#6D7D77]">(optional)</span>
            </label>
            <input
              type="number"
              min={1}
              value={maxRedemptions}
              onChange={(e) => setMaxRedemptions(e.target.value)}
              placeholder="Unlimited"
              className="w-full glass-input px-3.5 py-2 rounded-xl"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#084036] mb-1">
              Expiry Date <span className="font-normal text-[#6D7D77]">(optional)</span>
            </label>
            <input
              type="date"
              value={expiresDate}
              onChange={(e) => setExpiresDate(e.target.value)}
              className="w-full glass-input px-3.5 py-2 rounded-xl"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional note (e.g. Early-bird cohort scholarship)"
            className="flex-1 glass-input px-3.5 py-2 rounded-xl text-xs"
          />
          <button
            type="submit"
            disabled={saving}
            className="btn-forest px-5 py-2 text-xs gap-1.5 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>Create Promo Code</span>
          </button>
        </div>
      </form>

      <div className="bg-white border border-[#E6E8E0] rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F3F2E7] border-b border-[#E6E8E0] text-[#4B5B56] uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Scope</th>
                <th className="px-4 py-3">Redemptions</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E8E0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6D7D77]">
                    Loading promo codes...
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6D7D77]">
                    No promo codes created yet. Create a 100% scholarship or percentage coupon above.
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFBF8]">
                    <td className="px-4 py-3">
                      <span className="font-mono font-bold text-[#084036]">{c.code}</span>
                      {c.description && (
                        <div className="text-[11px] text-[#6D7D77]">{c.description}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#084036]">
                      {c.discountType === "PERCENT"
                        ? `${c.discountValue}% off`
                        : `₹${(c.discountValue / 100).toLocaleString("en-IN")} off`}
                    </td>
                    <td className="px-4 py-3 text-[#4B5B56]">
                      {c.course ? `${c.course.batchTag} (${c.course.title})` : "Sitewide"}
                    </td>
                    <td className="px-4 py-3 text-[#4B5B56]">
                      {c.redeemedCount} / {c.maxRedemptions ?? "∞"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          c.isActive
                            ? "bg-[#8EF3B8] text-[#084036]"
                            : "bg-[#F3F2E7] text-[#6D7D77]"
                        }`}
                      >
                        {c.isActive ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleCopyCode(c)}
                        title="Copy promo code"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E6E8E0] text-[#084036] hover:bg-[#F3F2E7] text-[11px] font-semibold"
                      >
                        {copiedId === c.id ? <Check className="w-3 h-3 text-[#147A65]" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === c.id ? "Copied" : "Copy"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggle(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E6E8E0] text-[#084036] hover:bg-[#F3F2E7] text-[11px] font-semibold"
                      >
                        <Power className="w-3 h-3" />
                        <span>{c.isActive ? "Pause" : "Activate"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        title={`Delete ${c.code}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
