/**
 * @module src/app/api/courses/[courseId]/checkout/verify/route.ts
 * @description Verifies synchronous Razorpay checkout signatures (`razorpay_order_id|razorpay_payment_id`)
 * and unlocks course enrollment immediately upon payment confirmation.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { verifyAndFulfillRazorpayPayment } from "@/lib/payments";
import { handleApiError } from "@/lib/api-error";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(5),
  razorpay_payment_id: z.string().min(5),
  razorpay_signature: z.string().min(10),
});

export async function POST(
  req: Request,
  { params }: { params: { courseId: string } }
) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message } },
        { status: 400 }
      );
    }

    const ok = await verifyAndFulfillRazorpayPayment({
      razorpayOrderId: parsed.data.razorpay_order_id,
      razorpayPaymentId: parsed.data.razorpay_payment_id,
      razorpaySignature: parsed.data.razorpay_signature,
      userId: session.sub,
      courseId: params.courseId,
    });

    if (!ok) {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_SIGNATURE", message: "Payment verification failed" } },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true, data: { verified: true } });
  } catch (error) {
    return handleApiError(error, "PAYMENT_VERIFY_ERROR", "Unable to verify payment");
  }
}
