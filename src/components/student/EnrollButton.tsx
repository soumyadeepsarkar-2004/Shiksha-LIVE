/**
 * @module src/components/student/EnrollButton.tsx
 * @description Interactive cohort enrollment and paid checkout trigger with idempotent order reservation.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, CheckCircle2, ShieldCheck, CreditCard, X } from "lucide-react";

interface EnrollButtonProps {
  courseId: string;
  courseTitle?: string;
  pricePaise?: number;
  isEnrolled: boolean;
  isAuthenticated: boolean;
  progressPct?: number;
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
  courseTitle = "Live Academic Cohort",
  pricePaise = 0,
  isEnrolled,
  isAuthenticated,
  progressPct = 0,
}: EnrollButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [enrolled, setEnrolled] = useState(isEnrolled);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkoutModal, setCheckoutModal] = useState<CheckoutModalData | null>(null);

  const isPaid = pricePaise > 0;
  const formattedPrice = `₹${(pricePaise / 100).toLocaleString("en-IN")}`;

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
            "Idempotency-Key": `cohort_${courseId}`,
          },
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error?.message || "Unable to initiate checkout");
        }

        const { order, gateway } = data.data;
        if (order.status === "PAID") {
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
    return (
      <button
        onClick={() => router.push(`/learn/${courseId}`)}
        className="w-full btn-mint py-3.5 px-6 text-xs sm:text-sm space-x-2 shadow-sm"
      >
        <CheckCircle2 className="w-5 h-5" />
        <span>Continue Learning ({progressPct}%)</span>
        <ArrowRight className="w-4 h-4 ml-1" />
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleEnroll}
        disabled={loading}
        className="w-full btn-forest py-3.5 px-6 text-xs sm:text-sm space-x-2 disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{isPaid ? "Preparing Checkout..." : "Enrolling..."}</span>
          </>
        ) : (
          <>
            {isPaid && <CreditCard className="w-4 h-4" />}
            <span>{isPaid ? `Enroll Now • ${formattedPrice}` : "Enroll in Cohort (Free Access)"}</span>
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
