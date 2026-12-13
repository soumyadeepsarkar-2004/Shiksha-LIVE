/**
 * @module src/components/student/EnrollButton.tsx
 * @description Interactive cohort enrollment and paid checkout trigger with idempotent order reservation.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, CheckCircle2, ShieldCheck, CreditCard, X, Tag, Star } from "lucide-react";

interface EnrollButtonProps {
  courseId: string;
  courseSlug?: string;
  courseTitle?: string;
  pricePaise?: number;
  isEnrolled: boolean;
  isAuthenticated: boolean;
  progressPct?: number;
  compact?: boolean;
}

interface AppliedPromo {
  code: string;
  discountPaise: number;
  finalPaise: number;
}

interface CheckoutModalData {
  orderId: string;
  amountPaise: number;
  provider: string;
  externalRef?: string | null;
  checkoutUrl?: string;
  razorpayKeyId?: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function EnrollButton({
  courseId,
  courseSlug,
  courseTitle = "Live Academic Cohort",
  pricePaise = 0,
  isEnrolled,
  isAuthenticated,
  progressPct = 0,
  compact = false,
}: EnrollButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [enrolled, setEnrolled] = useState(isEnrolled);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkoutModal, setCheckoutModal] = useState<CheckoutModalData | null>(null);
  const [showPromoBox, setShowPromoBox] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);

  const isPaid = pricePaise > 0;
  const effectivePaise = appliedPromo ? appliedPromo.finalPaise : pricePaise;
  const formattedBasePrice = `₹${(pricePaise / 100).toLocaleString("en-IN")}`;
  const formattedPrice = `₹${(effectivePaise / 100).toLocaleString("en-IN")}`;

  const handleApplyPromo = async () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/courses/${courseId}`);
      return;
    }
    const clean = promoInput.trim();
    if (!clean) {
      setPromoError("Enter a promo code first");
      return;
    }

    setPromoLoading(true);
    setPromoError(null);
    try {
      const res = await fetch(`/api/courses/${courseId}/coupon`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: clean }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Invalid promo code");
      }
      setAppliedPromo({
        code: json.data.code,
        discountPaise: json.data.discountPaise,
        finalPaise: json.data.finalPaise,
      });
      setPromoInput(json.data.code);
    } catch (err: any) {
      setAppliedPromo(null);
      setPromoError(err.message);
    } finally {
      setPromoLoading(false);
    }
  };

  const launchRazorpay = async (data: CheckoutModalData) => {
    if (!data.razorpayKeyId || !data.externalRef) return;
    if (!window.Razorpay) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
        document.body.appendChild(script);
      });
    }
    if (window.Razorpay) {
      const rzp = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.amountPaise,
        currency: "INR",
        name: "SikshaLive",
        description: courseTitle,
        order_id: data.externalRef,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            setLoading(true);
            const verifyRes = await fetch(`/api/courses/${courseId}/checkout/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            if (!verifyRes.ok) {
              const vJson = await verifyRes.json().catch(() => ({}));
              throw new Error(vJson.error?.message || "Payment signature verification failed");
            }
            setEnrolled(true);
            router.push(`/learn/${courseId}`);
            router.refresh();
          } catch (err: any) {
            setErrorMsg(err.message || "Payment verification failed. Contact support.");
            setLoading(false);
          }
        },
      });
      rzp.open();
    }
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/courses/${courseId}`);
      return;
    }

    if (enrolled) {
      router.push(`/learn/${courseId}`);
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      if (isPaid) {
        const res = await fetch(`/api/courses/${courseId}/checkout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": appliedPromo
              ? `cohort_${courseId}_${appliedPromo.code}`
              : `cohort_${courseId}`,
          },
          body: JSON.stringify({
            ...(appliedPromo ? { couponCode: appliedPromo.code } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error?.message || "Unable to initiate checkout");
        }

        const { order, gateway } = data.data;
        if (order.status === "PAID") {
          if (data.data.unlockedByCoupon) {
            setEnrolled(true);
            router.push(`/learn/${courseId}`);
            router.refresh();
            return;
          }
          const enrollRes = await fetch(`/api/courses/${courseId}/enroll`, { method: "POST" });
          if (enrollRes.ok) {
            setEnrolled(true);
            router.push(`/learn/${courseId}`);
            router.refresh();
            return;
          }
        }

        if (gateway?.checkoutUrl) {
          window.location.href = gateway.checkoutUrl;
          return;
        }

        const modalPayload: CheckoutModalData = {
          orderId: order.id,
          amountPaise: order.amountPaise,
          provider: gateway?.provider || order.provider,
          externalRef: gateway?.externalOrderId || order.externalRef,
          razorpayKeyId: gateway?.razorpayKeyId,
        };

        if (modalPayload.provider === "razorpay" && modalPayload.razorpayKeyId) {
          await launchRazorpay(modalPayload);
          setLoading(false);
          return;
        }

        setCheckoutModal(modalPayload);
        setLoading(false);
        return;
      }

      const res = await fetch(`/api/courses/${courseId}/enroll`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to enroll");
      }

      setEnrolled(true);
      router.push(`/learn/${courseId}`);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to process enrollment. Please try again.");
      setLoading(false);
    }
  };

  if (enrolled) {
    const isFinished = progressPct >= 100;
    return (
      <div className={compact ? "space-y-1.5" : "space-y-2.5"}>
        <button
          onClick={() => router.push(`/learn/${courseId}`)}
          className={`w-full btn-mint ${
            compact ? "py-2.5 px-3 text-xs space-x-1.5" : "py-3.5 px-6 text-xs sm:text-sm space-x-2"
          } shadow-sm`}
        >
          <CheckCircle2 className={compact ? "w-4 h-4 shrink-0" : "w-5 h-5"} />
          <span className="truncate">
            {isFinished ? "Completed • Revisit Course" : `Continue Learning (${progressPct}%)`}
          </span>
          {!compact && <ArrowRight className="w-4 h-4 ml-1" />}
        </button>

        {!compact && (
          <a
            href={courseSlug ? `/courses/${courseSlug}#reviews` : "#reviews"}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#F3F2E7] hover:bg-[#E7FCEB] border border-[#E6E8E0] text-xs font-semibold text-[#084036] transition"
          >
            <Star className="w-3.5 h-3.5 text-[#147A65]" />
            <span>{isFinished ? "Write Verified Course Review" : "Rate or Review Course"}</span>
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {isPaid && !compact && (
        <div className="space-y-2">
          {!showPromoBox && !appliedPromo ? (
            <button
              type="button"
              onClick={() => setShowPromoBox(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#147A65] hover:text-[#084036] transition"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Have a promo code?</span>
            </button>
          ) : appliedPromo ? (
            <div className="flex items-center justify-between gap-2 bg-[#E7FCEB] border border-[#A7EBC0] rounded-2xl px-3.5 py-2 text-xs text-[#084036]">
              <div className="flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-[#147A65] shrink-0" />
                <span>
                  <strong className="font-mono">{appliedPromo.code}</strong> applied ({" "}
                  <span className="line-through text-[#6D7D77]">{formattedBasePrice}</span>{" "}
                  <strong>{effectivePaise === 0 ? "FREE" : formattedPrice}</strong> )
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAppliedPromo(null);
                  setPromoInput("");
                  setPromoError(null);
                }}
                className="p-1 text-[#4B5B56] hover:text-[#084036]"
                aria-label="Remove promo code"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Enter promo code"
                  className="flex-1 glass-input px-3 py-1.5 rounded-xl text-xs uppercase font-mono"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  disabled={promoLoading}
                  className="px-3.5 py-1.5 rounded-xl bg-[#F3F2E7] hover:bg-[#E6E8E0] border border-[#E6E8E0] text-xs font-semibold text-[#084036] transition disabled:opacity-50"
                >
                  {promoLoading ? "..." : "Apply"}
                </button>
              </div>
              {promoError && <p className="text-[11px] text-red-600 font-medium">{promoError}</p>}
            </div>
          )}
        </div>
      )}

      <button
        onClick={handleEnroll}
        disabled={loading}
        className={`w-full btn-forest ${
          compact ? "py-2.5 px-3 text-xs space-x-1.5" : "py-3.5 px-6 text-xs sm:text-sm space-x-2"
        } disabled:opacity-50`}
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{isPaid ? "Preparing Checkout..." : "Enrolling..."}</span>
          </>
        ) : (
          <>
            {isPaid && effectivePaise > 0 && <CreditCard className="w-4 h-4" />}
            <span>
              {!isPaid
                ? "Enroll in Cohort (Free Access)"
                : effectivePaise === 0 && appliedPromo
                ? `Unlock Free with ${appliedPromo.code}`
                : `Enroll Now • ${formattedPrice}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
      {errorMsg && (
        <p className="text-xs text-red-600 text-center font-medium">{errorMsg}</p>
      )}

      {checkoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#084036]/50 backdrop-blur-sm p-4">
          <div className="max-w-md w-full bg-white border border-[#E6E8E0] rounded-3xl p-6 space-y-4 shadow-2xl text-[#084036]">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#147A65]">
                <ShieldCheck className="w-4 h-4 text-[#084036]" />
                <span>Idempotent Cohort Checkout</span>
              </div>
              <button
                onClick={() => setCheckoutModal(null)}
                className="p-1.5 rounded-lg text-[#4B5B56] hover:text-[#084036] hover:bg-[#F3F2E7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="font-semibold text-base text-[#084036]">{courseTitle}</h4>
              <p className="text-2xl font-headline font-semibold text-[#084036]">{formattedPrice} <span className="text-xs font-medium text-[#6D7D77]">INR</span></p>
            </div>

            <div className="bg-[#FAFBF8] border border-[#E6E8E0] rounded-2xl p-3.5 text-xs space-y-1.5 text-[#4B5B56]">
              <div className="flex justify-between">
                <span className="text-[#6D7D77]">Order ID</span>
                <span className="font-mono text-[#084036]">{checkoutModal.orderId}</span>
              </div>
              {checkoutModal.externalRef && (
                <div className="flex justify-between">
                  <span className="text-[#6D7D77]">Gateway Ref</span>
                  <span className="font-mono text-[#084036]">{checkoutModal.externalRef}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#6D7D77]">Verification</span>
                <span className="text-[#147A65] font-semibold">HMAC Webhook Protected</span>
              </div>
            </div>

            <p className="text-[11px] text-[#7A5400] bg-[#FFF8E6] border border-[#F4DF9F] rounded-xl p-3">
              Your idempotent order is reserved. Add live <code>RAZORPAY_KEY_ID</code> / <code>STRIPE_SECRET_KEY</code> merchant keys in Vercel Environment Variables to accept live card/UPI payments.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
