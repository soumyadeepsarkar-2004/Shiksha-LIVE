/**
 * @module src/lib/social-share.ts
 * @description Pre-filled social sharing intents, developer community Markdown generators (DEV.to,
 * GitHub Profile README, Hashnode, Notion), and LinkedIn License/Post builders.
 */

import { buildOgImagePath } from "@/lib/og-url";
import {
  buildVerifiedIdCardOgPath,
  type IdCardTheme,
} from "@/lib/id-card-meta";

export const SITE_ORIGIN =
  typeof process !== "undefined" && process.env.NEXT_PUBLIC_APP_URL
    ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "")
    : "https://sikshalive.online";

export type SocialPlatformId =
  | "linkedin"
  | "linkedin-cert"
  | "x"
  | "devto"
  | "hashnode"
  | "github"
  | "notion"
  | "whatsapp";

export interface LinkedInCertificationMeta {
  courseTitle: string;
  certificateCode: string;
  issuedAt: string;
  verifyUrl: string;
}

export interface ShareContextPayload {
  title: string;
  caption: string;
  shareUrl: string;
  ogImageUrl?: string;
  tags?: string[];
  badgeLabel?: string;
  linkedinCert?: LinkedInCertificationMeta;
}

export function buildIdCardShareDefaults(input: {
  fullName: string;
  roleTitle: string;
  cohortTag: string;
  courseTitle?: string;
  cityLabel: string;
  serialCode: string;
  scholarId?: string;
  verifiedPassUrl?: string;
  tierLabel?: string;
  theme?: IdCardTheme;
  isRegistered?: boolean;
  origin?: string;
}) {
  const origin = (input.origin || SITE_ORIGIN).replace(/\/+$/, "");
  const name = input.fullName.trim() || "Siksha Scholar";
  const role = input.roleTitle.trim() || "Cohort Scholar";
  const cohort = input.cohortTag.trim() || "COHORT 2026";
  const course = input.courseTitle?.trim();
  const shareUrl =
    input.verifiedPassUrl ||
    (input.scholarId
      ? `${origin}/scholar/${encodeURIComponent(input.scholarId)}`
      : `${origin}/id-card`);

  const ogPath = buildVerifiedIdCardOgPath({
    name,
    role,
    cohort,
    city: course ? `${course} • ${input.cityLabel}` : input.cityLabel,
    serial: input.serialCode,
    theme: input.theme || "forest",
    tierLabel: input.tierLabel || (input.isRegistered ? "VERIFIED SCHOLAR" : "COMMUNITY PREVIEW"),
    verified: Boolean(input.isRegistered),
    passPath: input.verifiedPassUrl
      ? `sikshalive.online/pass/${input.serialCode.toLowerCase()}`
      : "sikshalive.online/id-card",
  });
  const ogImageUrl = `${origin}${ogPath}`;

  const tierDesc = input.tierLabel ? ` [${input.tierLabel}]` : "";
  const courseLine = course ? `\nProgram Track: ${course} (${cohort})` : "";
  const caption =
    `Excited to share my verified SikshaLive ${cohort} Scholar ID Card${tierDesc} — ${role}!${courseLine}\n` +
    `Serial ID: ${input.serialCode} (${input.cityLabel})\n` +
    `Verify my official pass: ${shareUrl}\n\n` +
    `#SikshaLive #VerifiedScholar #BuildInPublic #LifelongLearning`;

  return {
    title: `${name} — ${course ? `${course} (${cohort})` : `${role} (${cohort})`} | SikshaLive Verified Pass`,
    caption,
    shareUrl,
    ogImageUrl,
    badgeLabel: course ? `${cohort} • ${course}` : `${cohort} • ${role}`,
    tags: ["sikshalive", "learning", "developers", "career"],
  };
}

export function buildCertificateShareDefaults(input: {
  recipientName: string;
  courseTitle: string;
  batchTag: string;
  durationLabel?: string | null;
  scorePct: number;
  certificateCode: string;
  issuedAt: string;
  origin?: string;
}) {
  const origin = (input.origin || SITE_ORIGIN).replace(/\/+$/, "");
  const verifyUrl = `${origin}/verify/${encodeURIComponent(input.certificateCode)}`;
  const durationText = input.durationLabel ? ` (${input.durationLabel})` : "";
  const ogImageUrl = `${origin}${buildOgImagePath({
    kicker: "VERIFIED SKILL CERTIFICATE",
    headline: input.courseTitle,
    subtitle: `Awarded to ${input.recipientName} • ${input.scorePct}% on proctored final exam`,
    pills: [
      `Cohort: ${input.batchTag}`,
      ...(input.durationLabel ? [`Duration: ${input.durationLabel}`] : []),
      `ID: ${input.certificateCode}`,
    ],
    footerLeft: "SikshaLive Cryptographic Credential Registry",
    footerRight: `sikshalive.online/verify/${input.certificateCode}`,
  })}`;

  const caption =
    `Thrilled to share that I completed "${input.courseTitle}"${durationText} on SikshaLive (${input.batchTag}) with ${input.scorePct}% on the final proctored evaluation!\n\n` +
    `Certificate ID: ${input.certificateCode}\n` +
    `Public verification: ${verifyUrl}\n\n` +
    `#SikshaLive #VerifiedCredential #Upskilling`;

  return {
    title: `${input.courseTitle} — Verified SikshaLive Certificate`,
    caption,
    shareUrl: verifyUrl,
    ogImageUrl,
    badgeLabel: `${input.courseTitle}${durationText}`,
    tags: ["sikshalive", "certification", "learning", "career"],
    linkedinCert: {
      courseTitle: input.courseTitle,
      certificateCode: input.certificateCode,
      issuedAt: input.issuedAt,
      verifyUrl,
    },
  };
}

export function buildDevToMarkdown(payload: ShareContextPayload): string {
  const tags = (payload.tags || ["sikshalive", "learning", "developers"])
    .slice(0, 4)
    .map((t) => t.replace(/[^a-z0-9]/gi, "").toLowerCase())
    .filter(Boolean);

  const ogSection = payload.ogImageUrl
    ? `![${payload.title}](${payload.ogImageUrl})\n\n`
    : "";

  return [
    "---",
    `title: ${payload.title.replace(/:/g, " -")}`,
    "published: false",
    `tags: ${tags.join(", ")}`,
    `canonical_url: ${payload.shareUrl}`,
    "---",
    "",
    ogSection + payload.caption,
    "",
    `> Verify credential / pass directly on SikshaLive: [Open Verification Link](${payload.shareUrl})`,
  ].join("\n");
}

export function buildGitHubReadmeSnippet(payload: ShareContextPayload): string {
  const safeBadge = encodeURIComponent(payload.badgeLabel || "Verified Credential").replace(/-/g, "--");
  return [
    `### ${payload.title}`,
    "",
    `[![SikshaLive](https://img.shields.io/badge/SikshaLive-${safeBadge}-084036?style=for-the-badge&labelColor=8EF3B8)](${payload.shareUrl})`,
    "",
    payload.caption
      .split("\n")
      .map((line) => `> ${line}`)
      .join("\n"),
  ].join("\n");
}

export function buildNotionSnippet(payload: ShareContextPayload): string {
  return [
    `### 🎓 ${payload.title}`,
    "",
    payload.caption,
    "",
    `- **Verification Link:** ${payload.shareUrl}`,
    ...(payload.ogImageUrl ? [`- **Preview Card Image:** ${payload.ogImageUrl}`] : []),
  ].join("\n");
}

export function buildPlatformShareAction(
  platform: SocialPlatformId,
  payload: ShareContextPayload
): { url: string; copyText: string; feedback: string } {
  const fullCaption = payload.caption.includes(payload.shareUrl)
    ? payload.caption
    : `${payload.caption}\n${payload.shareUrl}`;

  switch (platform) {
    case "linkedin": {
      return {
        url: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(fullCaption)}`,
        copyText: fullCaption,
        feedback: "Caption copied + LinkedIn post composer opened!",
      };
    }

    case "linkedin-cert": {
      const cert = payload.linkedinCert;
      if (!cert) {
        return buildPlatformShareAction("linkedin", payload);
      }
      const issued = new Date(cert.issuedAt);
      const params = new URLSearchParams({
        startTask: "CERTIFICATION_NAME",
        name: cert.courseTitle,
        organizationName: "SikshaLive",
        issueYear: String(issued.getFullYear()),
        issueMonth: String(issued.getMonth() + 1),
        certUrl: cert.verifyUrl,
        certId: cert.certificateCode,
      });
      return {
        url: `https://www.linkedin.com/profile/add?${params.toString()}`,
        copyText: cert.verifyUrl,
        feedback: "Verification link copied + LinkedIn Licenses & Certifications form opened!",
      };
    }

    case "x": {
      const compactCaption =
        payload.caption.length > 235
          ? `${payload.caption.slice(0, 232).trim()}...`
          : payload.caption;
      const tweetText = compactCaption.includes(payload.shareUrl)
        ? compactCaption.replace(payload.shareUrl, "").trim()
        : compactCaption;
      return {
        url: `https://x.com/intent/post?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(payload.shareUrl)}`,
        copyText: fullCaption,
        feedback: "Caption copied + X composer opened!",
      };
    }

    case "devto": {
      const md = buildDevToMarkdown(payload);
      return {
        url: `https://dev.to/new?prefill=${encodeURIComponent(md)}`,
        copyText: md,
        feedback: "DEV.to Markdown post pre-filled & copied!",
      };
    }

    case "hashnode": {
      const md = buildDevToMarkdown(payload);
      return {
        url: "https://hashnode.com/",
        copyText: md,
        feedback: "Markdown article copied to clipboard — paste into a new Hashnode draft!",
      };
    }

    case "github": {
      const snippet = buildGitHubReadmeSnippet(payload);
      return {
        url: "https://github.com/settings/profile",
        copyText: snippet,
        feedback: "GitHub README badge snippet copied — paste into your profile README!",
      };
    }

    case "notion": {
      const block = buildNotionSnippet(payload);
      return {
        url: "https://www.notion.so/",
        copyText: block,
        feedback: "Notion summary block copied — paste (Ctrl+V / Cmd+V) onto your Notion page!",
      };
    }

    case "whatsapp": {
      return {
        url: `https://api.whatsapp.com/send?text=${encodeURIComponent(fullCaption)}`,
        copyText: fullCaption,
        feedback: "Message copied + WhatsApp share opened!",
      };
    }
  }
}
