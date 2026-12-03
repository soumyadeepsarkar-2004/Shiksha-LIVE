/**
 * @module src/lib/payment-receipts.ts
 * @description Idempotent automated payment & promo-grant email receipts dispatched via Zoho Mail.
 */
import prisma from "@/lib/prisma";
import { isEmailConfigured, sendTransactionalEmail } from "@/lib/email";
import { formatInrFromPaise } from "@/lib/coupons";

/**
 * Send an itemized receipt email once per paid order (guarded atomically by receiptSentAt).
 */
export async function dispatchPaymentReceiptEmail(
  orderId: string
): Promise<{ sent: boolean; skipped?: boolean }> {
  if (!isEmailConfigured("official")) {
    return { sent: false, skipped: true };
  }

  const order = await prisma.paymentOrder.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { email: true, fullName: true } },
      course: { select: { id: true, title: true, batchTag: true, pricePaise: true } },
    },
  });

  if (!order || order.status !== "PAID" || order.receiptSentAt) {
    return { sent: false, skipped: true };
  }

  if (!order.user?.email || order.user.email.endsWith("@sikshalive.in")) {
    return { sent: false, skipped: true };
  }

  const claim = await prisma.paymentOrder.updateMany({
    where: { id: order.id, status: "PAID", receiptSentAt: null },
    data: { receiptSentAt: new Date() },
  });
  if (claim.count !== 1) {
    return { sent: false, skipped: true };
  }

  const listPricePaise = order.amountPaise + (order.discountPaise || 0);
  const paidAtStr = (order.paidAt || new Date()).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const lines = [
    `Receipt / Order ID: ${order.id}`,
    order.externalRef ? `Gateway Ref: ${order.externalRef}` : null,
    `Cohort: ${order.course.title} (${order.course.batchTag})`,
    `Date: ${paidAtStr} IST`,
    `Listed Tuition: ${formatInrFromPaise(listPricePaise)} INR`,
    order.couponCode && order.discountPaise > 0
      ? `Promo Discount (${order.couponCode}): -${formatInrFromPaise(order.discountPaise)} INR`
      : null,
    `Total Paid: ${formatInrFromPaise(order.amountPaise)} INR`,
    `Payment Method: ${order.provider.toUpperCase()}`,
    "",
    "Your full cohort curriculum, live classroom links, and certificate track are unlocked.",
  ].filter(Boolean) as string[];

  const result = await sendTransactionalEmail({
    to: order.user.email,
    recipientName: order.user.fullName,
    subject: `[SikshaLive Receipt] Enrollment Confirmed — ${order.course.title}`,
    title: "Official Cohort Payment Receipt",
    message: lines.join("\n"),
    linkPathOrUrl: `/learn/${order.course.id}`,
    ctaLabel: "Open Your Cohort Workspace",
    channel: "official",
  });

  if (!result.sent && !result.skipped) {
    // Allow future retry if transient SMTP failure occurred
    await prisma.paymentOrder
      .update({ where: { id: order.id }, data: { receiptSentAt: null } })
      .catch(() => {});
  }

  return result;
}
