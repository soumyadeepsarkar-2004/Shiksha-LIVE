/**
 * @module src/lib/email.ts
 * @description Zero-cost transactional & lifecycle email dispatcher using Nodemailer.
 * Supports Gmail + App Password by default (`smtp.gmail.com:465`), or any custom
 * SMTP provider (Brevo, Resend SMTP) via environment variables. Safely no-ops
 * in local/CI environments when SMTP credentials are not configured.
 */
import nodemailer from "nodemailer";
import { OFFICIAL_EMAIL, SUPPORT_EMAIL } from "@/lib/site-config";
import { logStructuredEvent } from "@/lib/logger";

const APP_BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://sikshalive.online").replace(/\/$/, "");

export type EmailChannel = "official" | "support";

function resolveSmtpCredentials(channel: EmailChannel = "official") {
  if (
    channel === "support" &&
    process.env.SUPPORT_SMTP_USER?.trim() &&
    process.env.SUPPORT_SMTP_PASS?.trim()
  ) {
    return {
      user: process.env.SUPPORT_SMTP_USER.trim(),
      pass: process.env.SUPPORT_SMTP_PASS.trim(),
      from:
        process.env.SUPPORT_SMTP_FROM?.trim() ||
        `SikshaLive Support <${process.env.SUPPORT_SMTP_USER.trim()}>`,
    };
  }

  const user = process.env.SMTP_USER?.trim() || "";
  const pass = process.env.SMTP_PASS?.trim() || "";
  return {
    user,
    pass,
    from:
      process.env.SMTP_FROM?.trim() ||
      (user ? `SikshaLive <${user}>` : `SikshaLive <${OFFICIAL_EMAIL}>`),
  };
}

export function isEmailConfigured(channel: EmailChannel = "official"): boolean {
  const creds = resolveSmtpCredentials(channel);
  return Boolean(creds.user && creds.pass);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildTransporter(creds: { user: string; pass: string }) {
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "465");
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: creds.user,
      pass: creds.pass,
    },
  });
}

function buildSikshaEmailHtml(params: {
  recipientName?: string;
  title: string;
  message: string;
  ctaLabel?: string;
  ctaUrl?: string;
}): string {
  const greeting = params.recipientName ? `Hi ${escapeHtml(params.recipientName)},` : "Hello,";
  const safeTitle = escapeHtml(params.title);
  const safeMessage = escapeHtml(params.message).replace(/\n/g, "<br/>");
  const buttonHtml = params.ctaUrl
    ? `<div style="margin-top:24px;">
         <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;background:#084036;color:#8EF3B8;text-decoration:none;font-weight:600;font-size:13px;padding:12px 24px;border-radius:999px;">
           ${escapeHtml(params.ctaLabel || "Open SikshaLive")}
         </a>
       </div>`
    : "";

  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#FAFBF8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#084036;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E6E8E0;border-radius:20px;overflow:hidden;">
      <div style="background:#084036;padding:20px 24px;color:#FFFFFF;">
        <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#8EF3B8;font-weight:700;">SikshaLive Notification</div>
        <h1 style="margin:6px 0 0;font-size:18px;font-weight:600;color:#FFFFFF;">${safeTitle}</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.6;color:#27443D;">
        <p style="margin:0 0 12px;font-weight:600;color:#084036;">${greeting}</p>
        <p style="margin:0;">${safeMessage}</p>
        ${buttonHtml}
      </div>
      <div style="padding:16px 24px;background:#F3F2E7;border-top:1px solid #E6E8E0;font-size:11px;color:#4B5B56;">
        SikshaLive Academic Learning Platform &bull; Support: <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" style="color:#084036;">${escapeHtml(SUPPORT_EMAIL)}</a> &bull; <a href="${escapeHtml(APP_BASE_URL)}" style="color:#084036;">${escapeHtml(APP_BASE_URL)}</a>
      </div>
    </div>
  </body>
</html>`;
}

export async function sendTransactionalEmail(params: {
  to: string;
  recipientName?: string;
  subject: string;
  title: string;
  message: string;
  linkPathOrUrl?: string | null;
  ctaLabel?: string;
  channel?: EmailChannel;
  replyTo?: string;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const channel = params.channel || "official";
  const creds = resolveSmtpCredentials(channel);
  if (!creds.user || !creds.pass) {
    return { sent: false, skipped: true };
  }

  const toEmail = params.to.trim();
  if (!toEmail || !toEmail.includes("@")) {
    return { sent: false, skipped: true };
  }

  try {
    const transporter = buildTransporter(creds);
    const replyTo =
      params.replyTo?.trim() ||
      process.env.SMTP_REPLY_TO?.trim() ||
      SUPPORT_EMAIL;
    const ctaUrl = params.linkPathOrUrl
      ? params.linkPathOrUrl.startsWith("http")
        ? params.linkPathOrUrl
        : `${APP_BASE_URL}${params.linkPathOrUrl.startsWith("/") ? "" : "/"}${params.linkPathOrUrl}`
      : APP_BASE_URL;

    await transporter.sendMail({
      from: creds.from,
      replyTo,
      to: toEmail,
      subject: params.subject,
      text: `${params.title}\n\n${params.message}\n\nOpen: ${ctaUrl}`,
      html: buildSikshaEmailHtml({
        recipientName: params.recipientName,
        title: params.title,
        message: params.message,
        ctaLabel: params.ctaLabel,
        ctaUrl,
      }),
    });

    return { sent: true };
  } catch (err: any) {
    logStructuredEvent("warn", "EMAIL_DISPATCH_WARNING", {
      channel: params.channel || "official",
      error: String(err?.message || err).slice(0, 200),
    });
    return { sent: false, error: err?.message || "SMTP_SEND_FAILED" };
  }
}
