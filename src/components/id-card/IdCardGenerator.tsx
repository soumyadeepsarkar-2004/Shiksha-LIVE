"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Image as ImageIcon,
  RefreshCw,
  Sparkles,
  Upload,
  X,
  CheckCircle2,
  IdCard,
  ShieldCheck,
  Lock,
} from "lucide-react";
import Link from "next/link";
import SocialShareToolkit from "@/components/social/SocialShareToolkit";
import { buildIdCardShareDefaults, SITE_ORIGIN } from "@/lib/social-share";
import {
  computeScholarSerial,
  resolveScholarTier,
  type EnrolledCohortPassOption,
} from "@/lib/id-card-meta";

type CardTheme = "forest" | "mint" | "sand";
type CardLayout = "portrait" | "landscape";

interface IdCardGeneratorProps {
  initialName?: string;
  initialRole?: string;
  initialCohort?: string;
  scholarId?: string;
  userRole?: string;
  enrollmentCount?: number;
  certificateCount?: number;
  enrolledCohorts?: EnrolledCohortPassOption[];
  isRegistered?: boolean;
  compact?: boolean;
}

const THEMES: Record<
  CardTheme,
  {
    label: string;
    bg: string;
    bgSecondary: string;
    fg: string;
    muted: string;
    accent: string;
    accentText: string;
    border: string;
    badgeBg: string;
    swatch: string;
  }
> = {
  forest: {
    label: "Deep Forest",
    bg: "#084036",
    bgSecondary: "#0B5245",
    fg: "#FFFFFF",
    muted: "#C9E5DC",
    accent: "#8EF3B8",
    accentText: "#084036",
    border: "#1A6354",
    badgeBg: "#12574A",
    swatch: "bg-[#084036]",
  },
  mint: {
    label: "Fresh Mint",
    bg: "#8EF3B8",
    bgSecondary: "#E7FCEB",
    fg: "#084036",
    muted: "#26594D",
    accent: "#084036",
    accentText: "#FFFFFF",
    border: "#68DA99",
    badgeBg: "#FFFFFF",
    swatch: "bg-[#8EF3B8]",
  },
  sand: {
    label: "Warm Sand",
    bg: "#F3F2E7",
    bgSecondary: "#FFFFFF",
    fg: "#084036",
    muted: "#4B5B56",
    accent: "#084036",
    accentText: "#8EF3B8",
    border: "#DCDFD2",
    badgeBg: "#E7FCEB",
    swatch: "bg-[#F3F2E7]",
  },
};

const ROLE_PRESETS = [
  "Cohort Scholar",
  "Full-Stack Builder",
  "Live Masterclass Member",
  "Verified Alumni",
];

function xmlEscape(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function hashSerial(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const code = (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
  return `SL-2026-${code.slice(0, 4)}-${code.slice(4, 8)}`;
}

function getInitials(name: string): string {
  const cleaned = name.trim() || "Siksha Scholar";
  return cleaned
    .split(/\s+/)
    .map((p) => p[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawCrest(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  boxFill: string,
  crestFill: string,
  playFill: string,
  dotFill: string
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, size, size, size * 0.24);
  ctx.fillStyle = boxFill;
  ctx.fill();

  const scale = size / 40;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Mortarboard diamond
  ctx.beginPath();
  ctx.moveTo(20, 7);
  ctx.lineTo(34, 14);
  ctx.lineTo(20, 21);
  ctx.lineTo(6, 14);
  ctx.closePath();
  ctx.fillStyle = crestFill;
  ctx.fill();

  // Open cohort pages
  ctx.beginPath();
  ctx.moveTo(10.5, 18.8);
  ctx.lineTo(10.5, 25.2);
  ctx.quadraticCurveTo(10.5, 28.5, 20, 29.5);
  ctx.quadraticCurveTo(29.5, 28.5, 29.5, 25.2);
  ctx.lineTo(29.5, 18.8);
  ctx.lineTo(20, 23.6);
  ctx.closePath();
  ctx.fillStyle = crestFill;
  ctx.fill();

  // Play spark
  ctx.beginPath();
  ctx.moveTo(18.2, 11.4);
  ctx.lineTo(23.4, 14);
  ctx.lineTo(18.2, 16.6);
  ctx.closePath();
  ctx.fillStyle = playFill;
  ctx.fill();

  // Broadcast dot
  ctx.beginPath();
  ctx.arc(32.5, 24.5, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = dotFill;
  ctx.fill();

  ctx.restore();
}

function drawVerificationMatrix(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seed: string,
  fill: string
) {
  const cells = 7;
  const cellSize = size / cells;
  let hash = 5381;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) + hash + seed.charCodeAt(i)) >>> 0;
  }

  ctx.save();
  ctx.fillStyle = fill;
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const isCorner =
        (row < 2 && col < 2) ||
        (row < 2 && col >= cells - 2) ||
        (row >= cells - 2 && col < 2);
      const bit = ((hash >> ((row * cells + col) % 24)) & 1) === 1;
      if (isCorner || bit) {
        drawRoundedRect(
          ctx,
          x + col * cellSize + 1,
          y + row * cellSize + 1,
          cellSize - 2,
          cellSize - 2,
          2
        );
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawVerifiedScholarSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  // Starburst outer medal points
  const spikes = 14;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.84;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = "#F5C451";
  ctx.fill();
  ctx.strokeStyle = "#084036";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner Fresh Mint disc
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.64, 0, Math.PI * 2);
  ctx.fillStyle = "#084036";
  ctx.fill();

  // Crisp Mint checkmark
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.28, cy + radius * 0.02);
  ctx.lineTo(cx - radius * 0.05, cy + radius * 0.24);
  ctx.lineTo(cx + radius * 0.32, cy - radius * 0.2);
  ctx.strokeStyle = "#8EF3B8";
  ctx.lineWidth = Math.max(3, radius * 0.14);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

export default function IdCardGenerator({
  initialName = "",
  initialRole = "Cohort Scholar",
  initialCohort = "SIKSHA MEMBER",
  scholarId,
  userRole,
  enrollmentCount = 0,
  certificateCount = 0,
  enrolledCohorts = [],
  isRegistered = false,
  compact = false,
}: IdCardGeneratorProps) {
  const [fullName, setFullName] = useState(initialName || "Siksha Scholar");
  const [roleTitle, setRoleTitle] = useState(initialRole);
  const [cohortTag, setCohortTag] = useState(initialCohort);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    () => enrolledCohorts[0]?.courseId || ""
  );
  const [cityLabel, setCityLabel] = useState("India • Live Cohort");
  const [theme, setTheme] = useState<CardTheme>(isRegistered ? "forest" : "sand");
  const [layout, setLayout] = useState<CardLayout>("portrait");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoImg, setPhotoImg] = useState<HTMLImageElement | null>(null);
  const [downloadedFmt, setDownloadedFmt] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string>(SITE_ORIGIN);
  const [signedShareState, setSignedShareState] = useState<{
    key: string;
    passUrl: string;
    ogImageUrl: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCohort = useMemo(
    () => enrolledCohorts.find((c) => c.courseId === selectedCourseId) || null,
    [enrolledCohorts, selectedCourseId]
  );

  const isAdmin = userRole === "ADMIN";
  const displayName = fullName.trim() || "Siksha Scholar";
  const displayRole = roleTitle.trim() || "Cohort Scholar";
  const displayCohort = !isRegistered
    ? "COMMUNITY 2026"
    : selectedCohort
      ? selectedCohort.batchTag.toUpperCase()
      : isAdmin
        ? cohortTag.trim().toUpperCase() || "FACULTY 2026"
        : "SIKSHA MEMBER";
  const displayCity = cityLabel.trim() || "Verified Digital Member";
  const cohortTrackLine = selectedCohort
    ? `${selectedCohort.courseTitle} • ${
        selectedCohort.certificateCode
          ? `CERTIFIED (${selectedCohort.scorePct}%)`
          : `${selectedCohort.progressPct}% TRACK`
      }`
    : "";

  const tierInfo = useMemo(
    () =>
      resolveScholarTier({
        role: userRole,
        enrollmentCount,
        certificateCount,
        selectedBatchTag: selectedCohort?.batchTag || null,
        cohortCertified: Boolean(selectedCohort?.certificateCode),
      }),
    [
      userRole,
      enrollmentCount,
      certificateCount,
      selectedCohort?.batchTag,
      selectedCohort?.certificateCode,
    ]
  );

  const serialCode = useMemo(
    () =>
      isRegistered && scholarId
        ? computeScholarSerial(scholarId)
        : `PRV-${hashSerial(displayName + displayCohort).slice(-8)}`,
    [isRegistered, scholarId, displayName, displayCohort]
  );

  const currentPassKey = `${displayName}|${displayRole}|${displayCohort}|${selectedCohort?.courseId || ""}|${displayCity}|${theme}|${layout}`;

  const mintSignedPassLink = async (): Promise<{
    shareUrl: string;
    ogImageUrl: string;
    title: string;
  } | null> => {
    if (!isRegistered) return null;
    if (signedShareState && signedShareState.key === currentPassKey) {
      return {
        shareUrl: signedShareState.passUrl,
        ogImageUrl: signedShareState.ogImageUrl,
        title: `${displayName} — ${
          selectedCohort ? `${selectedCohort.courseTitle} (${displayCohort})` : `${displayRole} (${displayCohort})`
        } | SikshaLive Verified Pass`,
      };
    }

    try {
      const res = await fetch("/api/id-card/share-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: displayName,
          roleTitle: displayRole,
          cohortTag: displayCohort,
          ...(selectedCohort ? { courseId: selectedCohort.courseId } : {}),
          cityLabel: displayCity,
          theme,
          layout,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data?.passUrl) {
        const nextState = {
          key: currentPassKey,
          passUrl: json.data.passUrl as string,
          ogImageUrl: json.data.ogImageUrl as string,
        };
        setSignedShareState(nextState);
        return {
          shareUrl: nextState.passUrl,
          ogImageUrl: nextState.ogImageUrl,
          title: `${displayName} — ${
            selectedCohort ? `${selectedCohort.courseTitle} (${displayCohort})` : `${displayRole} (${displayCohort})`
          } | SikshaLive Verified Pass`,
        };
      }
    } catch {
      // Fallback gracefully below
    }
    return null;
  };

  // Keep a debounced signed /pass/[token] ready for live social link preview when registered
  useEffect(() => {
    if (!isRegistered) return;
    if (signedShareState?.key === currentPassKey) return;
    const timer = window.setTimeout(() => {
      void mintSignedPassLink();
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRegistered, currentPassKey]);

  const shareDefaults = useMemo(
    () =>
      buildIdCardShareDefaults({
        fullName: displayName,
        roleTitle: displayRole,
        cohortTag: displayCohort,
        courseTitle: selectedCohort?.courseTitle,
        cityLabel: displayCity,
        serialCode,
        scholarId,
        verifiedPassUrl:
          isRegistered && signedShareState?.key === currentPassKey
            ? signedShareState.passUrl
            : undefined,
        tierLabel: isRegistered ? tierInfo.tierLabel : undefined,
        theme,
        isRegistered,
        origin,
      }),
    [
      displayName,
      displayRole,
      displayCohort,
      selectedCohort?.courseTitle,
      displayCity,
      serialCode,
      scholarId,
      isRegistered,
      signedShareState,
      currentPassKey,
      tierInfo.tierLabel,
      theme,
      origin,
    ]
  );

  const [fontsLoadedTick, setFontsLoadedTick] = useState(0);

  useEffect(() => {
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready
        .then(() => setFontsLoadedTick((t) => t + 1))
        .catch(() => undefined);
    }
  }, []);

  // Load uploaded image element for Canvas drawing
  useEffect(() => {
    if (!photoDataUrl) {
      setPhotoImg(null);
      return;
    }
    const img = new window.Image();
    img.onload = () => setPhotoImg(img);
    img.src = photoDataUrl;
  }, [photoDataUrl]);

  // Paint live WYSIWYG ID Card onto Canvas whenever fields change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isPortrait = layout === "portrait";
    const width = isPortrait ? 760 : 1120;
    const cardTop = isPortrait ? 170 : 0;
    const cardHeight = isPortrait ? 1100 : 660;
    const height = cardTop + cardHeight;
    canvas.width = width;
    canvas.height = height;

    const t = THEMES[theme];
    const initials = getInitials(displayName);
    const isForest = theme === "forest";

    ctx.clearRect(0, 0, width, height);

    if (isPortrait) {
      // 1. Woven Dual-Strap Holding Lanyard / Collar Ribbon (Behind Card Clip)
      // Left rear strap
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(228, 0);
      ctx.lineTo(298, 0);
      ctx.lineTo(412, 134);
      ctx.lineTo(348, 134);
      ctx.closePath();
      ctx.fillStyle = "#052E27";
      ctx.fill();
      ctx.strokeStyle = "#5FD493";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Right front collar strap
      ctx.beginPath();
      ctx.moveTo(462, 0);
      ctx.lineTo(532, 0);
      ctx.lineTo(412, 136);
      ctx.lineTo(348, 136);
      ctx.closePath();
      ctx.fillStyle = "#084036";
      ctx.fill();
      ctx.strokeStyle = "#8EF3B8";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Crimped lanyard sleeve / collar buckle
      drawRoundedRect(ctx, 344, 114, 72, 34, 8);
      ctx.fillStyle = "#0F5A4D";
      ctx.fill();
      ctx.strokeStyle = "#8EF3B8";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Metal split ring above card slot
      ctx.beginPath();
      ctx.arc(380, 158, 13, 0, Math.PI * 2);
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }

    // 2. Card Base Surface
    ctx.save();
    ctx.translate(0, cardTop);

    drawRoundedRect(ctx, 0, 0, width, cardHeight, 42);
    ctx.fillStyle = t.bg;
    ctx.fill();

    // Subtle organic wave ribbon across card background
    ctx.save();
    ctx.beginPath();
    if (isPortrait) {
      ctx.moveTo(-40, 760);
      ctx.bezierCurveTo(180, 680, 420, 860, 800, 720);
    } else {
      ctx.moveTo(-40, 470);
      ctx.bezierCurveTo(280, 560, 640, 380, 1180, 480);
    }
    ctx.strokeStyle = isForest ? "rgba(142, 243, 184, 0.16)" : "rgba(8, 64, 54, 0.08)";
    ctx.lineWidth = isPortrait ? 44 : 38;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();

    // Outer border hairline (exclusive Gold-accent rim for Verified Registered accounts)
    drawRoundedRect(ctx, 2, 2, width - 4, cardHeight - 4, 40);
    ctx.strokeStyle = isRegistered ? "#F5C451" : t.border;
    ctx.lineWidth = isRegistered ? 5 : 4;
    ctx.stroke();

    if (isPortrait) {
      // Lanyard cutout punch slot at top of card
      drawRoundedRect(ctx, width / 2 - 58, 32, 116, 18, 9);
      ctx.fillStyle = isForest ? "#052E27" : "#DCE3D8";
      ctx.fill();

      // Header brand lockup
      drawCrest(
        ctx,
        56,
        82,
        66,
        isForest ? "#8EF3B8" : "#084036",
        isForest ? "#084036" : "#8EF3B8",
        isForest ? "#8EF3B8" : "#084036",
        isForest ? "#084036" : "#FFFFFF"
      );

      ctx.font = '700 36px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
      ctx.fillStyle = t.fg;
      ctx.fillText("Siksha", 140, 118);
      const sikshaW = ctx.measureText("Siksha").width;
      ctx.fillStyle = isForest ? "#8EF3B8" : "#147A65";
      ctx.fillText("Live", 140 + sikshaW, 118);

      ctx.font = "600 15px Inter, system-ui, sans-serif";
      ctx.fillStyle = isRegistered ? "#F5C451" : t.muted;
      ctx.fillText(
        isRegistered ? tierInfo.headerSubtitle : "COMMUNITY PREVIEW PASS",
        140,
        144
      );

      // Cohort Badge top-right
      ctx.font = "700 17px Inter, system-ui, sans-serif";
      const tagW = Math.min(240, Math.max(130, ctx.measureText(displayCohort).width + 36));
      drawRoundedRect(ctx, width - 56 - tagW, 92, tagW, 44, 22);
      ctx.fillStyle = t.accent;
      ctx.fill();
      ctx.fillStyle = t.accentText;
      ctx.textAlign = "center";
      ctx.fillText(displayCohort, width - 56 - tagW / 2, 120);
      ctx.textAlign = "left";

      // Avatar Circle / Photo or Monogram
      const cx = width / 2;
      const cy = 338;
      const radius = 128;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
      ctx.strokeStyle = isRegistered ? "#F5C451" : isForest ? "#8EF3B8" : "#084036";
      ctx.lineWidth = isRegistered ? 7 : 6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      if (photoImg) {
        const scale = Math.max((radius * 2) / photoImg.width, (radius * 2) / photoImg.height);
        const sw = photoImg.width * scale;
        const sh = photoImg.height * scale;
        ctx.drawImage(photoImg, cx - sw / 2, cy - sh / 2, sw, sh);
      } else {
        ctx.fillStyle = isForest ? "#115C4E" : "#FFFFFF";
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
        ctx.font = '700 84px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
        ctx.fillStyle = isForest ? "#8EF3B8" : "#084036";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(initials, cx, cy + 4);
      }
      ctx.restore();

      if (isRegistered) {
        drawVerifiedScholarSeal(ctx, cx + 92, cy + 92, 34);
      }

      // Member Name & Role centered
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      let nameFontSize = 54;
      ctx.font = `700 ${nameFontSize}px "Plus Jakarta Sans", Inter, system-ui, sans-serif`;
      while (ctx.measureText(displayName).width > width - 110 && nameFontSize > 30) {
        nameFontSize -= 2;
        ctx.font = `700 ${nameFontSize}px "Plus Jakarta Sans", Inter, system-ui, sans-serif`;
      }
      ctx.fillStyle = t.fg;
      ctx.fillText(displayName, width / 2, 560);

      // Role Pill
      ctx.font = "600 22px Inter, system-ui, sans-serif";
      const roleW = Math.min(width - 140, ctx.measureText(displayRole).width + 56);
      drawRoundedRect(ctx, width / 2 - roleW / 2, 590, roleW, 48, 24);
      ctx.fillStyle = t.badgeBg;
      ctx.fill();
      ctx.fillStyle = isForest ? "#8EF3B8" : "#084036";
      ctx.fillText(displayRole, width / 2, 622);

      // Campus / City line & Specialized Cohort Track
      ctx.font = "500 21px Inter, system-ui, sans-serif";
      ctx.fillStyle = t.muted;
      ctx.fillText(displayCity, width / 2, 682);
      if (cohortTrackLine) {
        ctx.font = "600 17px Inter, system-ui, sans-serif";
        ctx.fillStyle = isForest ? "#8EF3B8" : "#147A65";
        ctx.fillText(cohortTrackLine.slice(0, 44), width / 2, 718);
      }

      // Bottom white editorial credential footer panel
      drawRoundedRect(ctx, 48, 804, width - 96, 240, 28);
      ctx.fillStyle = isForest ? "#FAFBF8" : "#FFFFFF";
      ctx.fill();

      ctx.textAlign = "left";
      ctx.font = "700 16px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#147A65";
      ctx.fillText(isRegistered ? "VERIFIED CREDENTIAL PASS ID" : "COMMUNITY PREVIEW SERIAL", 82, 856);

      ctx.font = "700 28px monospace";
      ctx.fillStyle = "#084036";
      ctx.fillText(serialCode, 82, 898);

      ctx.font = "500 18px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#4B5B56";
      ctx.fillText(
        isRegistered
          ? `${tierInfo.tierLabel} • Tamper-Proof Identity`
          : "Free Community Studio • Register for Verified Seal",
        82,
        944
      );

      ctx.font = "600 17px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#084036";
      ctx.fillText("sikshalive.online", 82, 1004);

      // Verification Matrix on bottom right inside panel
      drawRoundedRect(ctx, width - 196, 844, 114, 114, 16);
      ctx.fillStyle = "#F3F2E7";
      ctx.fill();
      drawVerificationMatrix(ctx, width - 184, 856, 90, displayName + serialCode, "#084036");

      ctx.textAlign = "center";
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      ctx.fillStyle = isRegistered ? "#084036" : "#6D7D77";
      ctx.fillText(isRegistered ? "VERIFIED ID" : "PREVIEW ONLY", width - 139, 982);
    } else {
      // LANDSCAPE COMMUNITY BADGE (1120x660) — clean without lanyard
      drawCrest(
        ctx,
        64,
        56,
        74,
        isForest ? "#8EF3B8" : "#084036",
        isForest ? "#084036" : "#8EF3B8",
        isForest ? "#8EF3B8" : "#084036",
        isForest ? "#084036" : "#FFFFFF"
      );

      ctx.font = '700 40px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
      ctx.fillStyle = t.fg;
      ctx.fillText("Siksha", 156, 98);
      const sikshaW = ctx.measureText("Siksha").width;
      ctx.fillStyle = isForest ? "#8EF3B8" : "#147A65";
      ctx.fillText("Live", 156 + sikshaW, 98);

      ctx.font = "600 15px Inter, system-ui, sans-serif";
      ctx.fillStyle = isRegistered ? "#F5C451" : t.muted;
      ctx.fillText(
        isRegistered ? tierInfo.headerSubtitle : "COMMUNITY PREVIEW BADGE",
        156,
        126
      );

      // Top-right cohort tag
      ctx.font = "700 18px Inter, system-ui, sans-serif";
      const tagW = Math.min(280, Math.max(150, ctx.measureText(displayCohort).width + 42));
      drawRoundedRect(ctx, width - 64 - tagW, 66, tagW, 48, 24);
      ctx.fillStyle = t.accent;
      ctx.fill();
      ctx.fillStyle = t.accentText;
      ctx.textAlign = "center";
      ctx.fillText(displayCohort, width - 64 - tagW / 2, 96);
      ctx.textAlign = "left";

      // Avatar Circle Left
      const cx = 186;
      const cy = 342;
      const radius = 114;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 7, 0, Math.PI * 2);
      ctx.strokeStyle = isRegistered ? "#F5C451" : isForest ? "#8EF3B8" : "#084036";
      ctx.lineWidth = isRegistered ? 7 : 6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      if (photoImg) {
        const scale = Math.max((radius * 2) / photoImg.width, (radius * 2) / photoImg.height);
        const sw = photoImg.width * scale;
        const sh = photoImg.height * scale;
        ctx.drawImage(photoImg, cx - sw / 2, cy - sh / 2, sw, sh);
      } else {
        ctx.fillStyle = isForest ? "#115C4E" : "#FFFFFF";
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
        ctx.font = '700 76px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
        ctx.fillStyle = isForest ? "#8EF3B8" : "#084036";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(initials, cx, cy + 4);
      }
      ctx.restore();

      if (isRegistered) {
        drawVerifiedScholarSeal(ctx, cx + 82, cy + 82, 30);
      }

      // Right Text Content
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      let nameFontSize = 56;
      ctx.font = `700 ${nameFontSize}px "Plus Jakarta Sans", Inter, system-ui, sans-serif`;
      while (ctx.measureText(displayName).width > 560 && nameFontSize > 32) {
        nameFontSize -= 2;
        ctx.font = `700 ${nameFontSize}px "Plus Jakarta Sans", Inter, system-ui, sans-serif`;
      }
      ctx.fillStyle = t.fg;
      ctx.fillText(displayName, 354, 294);

      ctx.font = "600 22px Inter, system-ui, sans-serif";
      const roleW = Math.min(540, ctx.measureText(displayRole).width + 52);
      drawRoundedRect(ctx, 354, 322, roleW, 46, 23);
      ctx.fillStyle = t.badgeBg;
      ctx.fill();
      ctx.fillStyle = isForest ? "#8EF3B8" : "#084036";
      ctx.fillText(displayRole, 380, 352);

      ctx.font = "500 22px Inter, system-ui, sans-serif";
      ctx.fillStyle = t.muted;
      ctx.fillText(displayCity, 354, 412);
      if (cohortTrackLine) {
        ctx.font = "600 18px Inter, system-ui, sans-serif";
        ctx.fillStyle = isForest ? "#8EF3B8" : "#147A65";
        ctx.fillText(cohortTrackLine.slice(0, 48), 354, 448);
      }

      // Footer strip inside landscape badge
      drawRoundedRect(ctx, 64, 514, width - 128, 92, 24);
      ctx.fillStyle = isForest ? "#FAFBF8" : "#FFFFFF";
      ctx.fill();

      ctx.font = "700 14px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#147A65";
      ctx.fillText(isRegistered ? "VERIFIED PASS SERIAL ID" : "COMMUNITY PREVIEW SERIAL", 96, 550);
      ctx.font = "700 24px monospace";
      ctx.fillStyle = "#084036";
      ctx.fillText(serialCode, 96, 582);

      ctx.font = "600 18px Inter, system-ui, sans-serif";
      ctx.fillStyle = "#084036";
      ctx.fillText("sikshalive.online", width - 350, 568);

      drawVerificationMatrix(ctx, width - 150, 526, 68, displayName + serialCode, "#084036");
    }

    ctx.restore();

    // 3. Draw Front Metallic Clip Clasping the Top Lanyard Slot (On Top of Card Edge)
    if (isPortrait) {
      ctx.save();
      drawRoundedRect(ctx, 358, 160, 44, 58, 10);
      ctx.fillStyle = "#E2E8F0";
      ctx.fill();
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Inner dark forest latch rivet on clasp
      drawRoundedRect(ctx, 368, 174, 24, 28, 6);
      ctx.fillStyle = "#084036";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(380, 188, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#8EF3B8";
      ctx.fill();
      ctx.restore();
    }
  }, [
    displayName,
    displayRole,
    displayCohort,
    displayCity,
    cohortTrackLine,
    theme,
    layout,
    photoImg,
    serialCode,
    isRegistered,
    tierInfo.headerSubtitle,
    tierInfo.tierLabel,
    fontsLoadedTick,
  ]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 4 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const slugName = displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "scholar";

  const getCanvasPngBlob = (): Promise<Blob | null> => {
    const canvas = canvasRef.current;
    if (!canvas) return Promise.resolve(null);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png", 0.96);
    });
  };

  const downloadRaster = (format: "png" | "jpeg" | "webp") => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mime =
      format === "png" ? "image/png" : format === "jpeg" ? "image/jpeg" : "image/webp";
    const ext = format === "jpeg" ? "jpg" : format;

    let dataUrl: string;
    if (format === "jpeg") {
      // Composite onto Warm Sand backdrop for JPEG (which does not support alpha transparency)
      const tmp = document.createElement("canvas");
      tmp.width = canvas.width;
      tmp.height = canvas.height;
      const tCtx = tmp.getContext("2d");
      if (tCtx) {
        tCtx.fillStyle = "#F3F2E7";
        tCtx.fillRect(0, 0, tmp.width, tmp.height);
        tCtx.drawImage(canvas, 0, 0);
        dataUrl = tmp.toDataURL(mime, 0.96);
      } else {
        dataUrl = canvas.toDataURL(mime, 0.96);
      }
    } else {
      dataUrl = canvas.toDataURL(mime, 0.96);
    }

    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `sikshalive-id-${slugName}.${ext}`;
    link.click();
    setDownloadedFmt(ext.toUpperCase());
    setTimeout(() => setDownloadedFmt(null), 2200);
  };

  const downloadSvg = () => {
    const isPortrait = layout === "portrait";
    const w = isPortrait ? 760 : 1120;
    const cardTop = isPortrait ? 170 : 0;
    const h = isPortrait ? 1270 : 660;
    const t = THEMES[theme];
    const isForest = theme === "forest";
    const initials = xmlEscape(getInitials(displayName));
    const safeName = xmlEscape(displayName);
    const safeRole = xmlEscape(displayRole);
    const safeCohort = xmlEscape(displayCohort);
    const safeCity = xmlEscape(displayCity);
    const safeSerial = xmlEscape(serialCode);

    const avatarContent = photoDataUrl
      ? `<image href="${photoDataUrl}" x="${isPortrait ? 252 : 72}" y="${
          isPortrait ? 210 + cardTop : 228
        }" width="${isPortrait ? 256 : 228}" height="${
          isPortrait ? 256 : 228
        }" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>`
      : `<circle cx="${isPortrait ? 380 : 186}" cy="${
          isPortrait ? 338 + cardTop : 342
        }" r="${isPortrait ? 128 : 114}" fill="${isForest ? "#115C4E" : "#FFFFFF"}"/>
         <text x="${isPortrait ? 380 : 186}" y="${
          isPortrait ? 364 + cardTop : 366
        }" text-anchor="middle" fill="${
          isForest ? "#8EF3B8" : "#084036"
        }" font-family="'Plus Jakarta Sans', Inter, sans-serif" font-size="${
          isPortrait ? 84 : 76
        }" font-weight="700">${initials}</text>`;

    const sealSvg = (cxPos: number, cyPos: number, r: number) =>
      isRegistered
        ? `<g>
            <circle cx="${cxPos}" cy="${cyPos}" r="${r}" fill="#F5C451" stroke="#084036" stroke-width="3"/>
            <circle cx="${cxPos}" cy="${cyPos}" r="${Math.round(r * 0.65)}" fill="#084036"/>
            <path d="M${cxPos - r * 0.28} ${cyPos + 1}L${cxPos - r * 0.05} ${cyPos + r * 0.24}L${cxPos + r * 0.32} ${cyPos - r * 0.2}" stroke="#8EF3B8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
           </g>`
        : "";
    const safeSubLabel = xmlEscape(
      isRegistered ? tierInfo.headerSubtitle : isPortrait ? "COMMUNITY PREVIEW PASS" : "COMMUNITY PREVIEW BADGE"
    );
    const ringStroke = isRegistered ? "#F5C451" : isForest ? "#8EF3B8" : "#084036";

    const bodySvg = isPortrait
      ? `
        <!-- Collar Lanyard Back & Front Ribbons -->
        <polygon points="228,0 298,0 412,134 348,134" fill="#052E27" stroke="#5FD493" stroke-width="3"/>
        <polygon points="462,0 532,0 412,136 348,136" fill="#084036" stroke="#8EF3B8" stroke-width="3"/>
        <rect x="344" y="114" width="72" height="34" rx="8" fill="#0F5A4D" stroke="#8EF3B8" stroke-width="2.5"/>
        <circle cx="380" cy="158" r="13" fill="none" stroke="#CBD5E1" stroke-width="5"/>
        <!-- Main Card Surface Shifted Below Lanyard -->
        <rect x="2" y="${cardTop + 2}" width="${w - 4}" height="1096" rx="40" fill="${t.bg}" stroke="${isRegistered ? "#F5C451" : t.border}" stroke-width="4"/>
        <rect x="322" y="${cardTop + 32}" width="116" height="18" rx="9" fill="${isForest ? "#052E27" : "#DCE3D8"}"/>
        <rect x="56" y="${cardTop + 82}" width="66" height="66" rx="16" fill="${isForest ? "#8EF3B8" : "#084036"}"/>
        <path d="M89 ${cardTop + 93}L112 ${cardTop + 104.5}L89 ${cardTop + 116}L66 ${cardTop + 104.5}L89 ${cardTop + 93}Z" fill="${isForest ? "#084036" : "#8EF3B8"}"/>
        <text x="140" y="${cardTop + 118}" fill="${t.fg}" font-family="'Plus Jakarta Sans', Inter, sans-serif" font-size="36" font-weight="700">Siksha<tspan fill="${isForest ? "#8EF3B8" : "#147A65"}">Live</tspan></text>
        <text x="140" y="${cardTop + 144}" fill="${isRegistered ? "#F5C451" : t.muted}" font-family="Inter, sans-serif" font-size="15" font-weight="600">${safeSubLabel}</text>
        <rect x="514" y="${cardTop + 92}" width="190" height="44" rx="22" fill="${t.accent}"/>
        <text x="609" y="${cardTop + 120}" text-anchor="middle" fill="${t.accentText}" font-family="Inter, sans-serif" font-size="16" font-weight="700">${safeCohort}</text>
        <clipPath id="avatarClip"><circle cx="380" cy="${cardTop + 338}" r="128"/></clipPath>
        <circle cx="380" cy="${cardTop + 338}" r="134" stroke="${ringStroke}" stroke-width="6" fill="none"/>
        ${avatarContent}
        ${sealSvg(472, cardTop + 430, 32)}
        <text x="380" y="${cardTop + 560}" text-anchor="middle" fill="${t.fg}" font-family="'Plus Jakarta Sans', Inter, sans-serif" font-size="48" font-weight="700">${safeName}</text>
        <rect x="210" y="${cardTop + 590}" width="340" height="48" rx="24" fill="${t.badgeBg}"/>
        <text x="380" y="${cardTop + 622}" text-anchor="middle" fill="${isForest ? "#8EF3B8" : "#084036"}" font-family="Inter, sans-serif" font-size="21" font-weight="600">${safeRole}</text>
        <text x="380" y="${cardTop + 682}" text-anchor="middle" fill="${t.muted}" font-family="Inter, sans-serif" font-size="21" font-weight="500">${safeCity}</text>
        <rect x="48" y="${cardTop + 804}" width="664" height="240" rx="28" fill="${isForest ? "#FAFBF8" : "#FFFFFF"}"/>
        <text x="82" y="${cardTop + 856}" fill="#147A65" font-family="Inter, sans-serif" font-size="16" font-weight="700">${isRegistered ? "VERIFIED CREDENTIAL PASS ID" : "COMMUNITY PREVIEW SERIAL"}</text>
        <text x="82" y="${cardTop + 898}" fill="#084036" font-family="monospace" font-size="28" font-weight="700">${safeSerial}</text>
        <text x="82" y="${cardTop + 944}" fill="#4B5B56" font-family="Inter, sans-serif" font-size="18" font-weight="500">${isRegistered ? xmlEscape(`${tierInfo.tierLabel} • Tamper-Proof Identity`) : "Free Community Studio • Register for Verified Seal"}</text>
        <text x="82" y="${cardTop + 1004}" fill="#084036" font-family="Inter, sans-serif" font-size="17" font-weight="600">sikshalive.online</text>
        <!-- Front Clasp Gripping Slot -->
        <rect x="358" y="160" width="44" height="58" rx="10" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2.5"/>
        <rect x="368" y="174" width="24" height="28" rx="6" fill="#084036"/>
        <circle cx="380" cy="188" r="4.5" fill="#8EF3B8"/>`
      : `
        <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="40" fill="${t.bg}" stroke="${isRegistered ? "#F5C451" : t.border}" stroke-width="4"/>
        <rect x="64" y="56" width="74" height="74" rx="18" fill="${isForest ? "#8EF3B8" : "#084036"}"/>
        <path d="M101 69L127 82L101 95L75 82L101 69Z" fill="${isForest ? "#084036" : "#8EF3B8"}"/>
        <text x="156" y="98" fill="${t.fg}" font-family="'Plus Jakarta Sans', Inter, sans-serif" font-size="40" font-weight="700">Siksha<tspan fill="${isForest ? "#8EF3B8" : "#147A65"}">Live</tspan></text>
        <text x="156" y="126" fill="${isRegistered ? "#F5C451" : t.muted}" font-family="Inter, sans-serif" font-size="15" font-weight="600">${safeSubLabel}</text>
        <rect x="836" y="66" width="220" height="48" rx="24" fill="${t.accent}"/>
        <text x="946" y="96" text-anchor="middle" fill="${t.accentText}" font-family="Inter, sans-serif" font-size="17" font-weight="700">${safeCohort}</text>
        <clipPath id="avatarClip"><circle cx="186" cy="342" r="114"/></clipPath>
        <circle cx="186" cy="342" r="120" stroke="${ringStroke}" stroke-width="6" fill="none"/>
        ${avatarContent}
        ${sealSvg(268, 424, 28)}
        <text x="354" y="294" fill="${t.fg}" font-family="'Plus Jakarta Sans', Inter, sans-serif" font-size="50" font-weight="700">${safeName}</text>
        <rect x="354" y="322" width="360" height="46" rx="23" fill="${t.badgeBg}"/>
        <text x="534" y="352" text-anchor="middle" fill="${isForest ? "#8EF3B8" : "#084036"}" font-family="Inter, sans-serif" font-size="21" font-weight="600">${safeRole}</text>
        <text x="354" y="412" fill="${t.muted}" font-family="Inter, sans-serif" font-size="22" font-weight="500">${safeCity}</text>
        <rect x="64" y="514" width="992" height="92" rx="24" fill="${isForest ? "#FAFBF8" : "#FFFFFF"}"/>
        <text x="96" y="550" fill="#147A65" font-family="Inter, sans-serif" font-size="14" font-weight="700">${isRegistered ? "VERIFIED PASS SERIAL ID" : "COMMUNITY PREVIEW SERIAL"}</text>
        <text x="96" y="582" fill="#084036" font-family="monospace" font-size="24" font-weight="700">${safeSerial}</text>
        <text x="800" y="568" fill="#084036" font-family="Inter, sans-serif" font-size="18" font-weight="600">sikshalive.online</text>`;

    const svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" xmlns="http://www.w3.org/2000/svg">
      ${bodySvg}
    </svg>`;

    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sikshalive-id-${slugName}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedFmt("SVG");
    setTimeout(() => setDownloadedFmt(null), 2200);
  };

  return (
    <div
      className={`rounded-3xl bg-white border border-[#E6E8E0] shadow-[0_20px_60px_-20px_rgba(8,64,54,0.14)] ${
        compact ? "p-6 sm:p-10" : "p-6 sm:p-10"
      }`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Customization Controls */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EF3B8]/60 text-[#084036] text-[11px] font-semibold uppercase tracking-wider">
                <IdCard className="w-3.5 h-3.5" />
                <span>Interactive Member Pass Studio</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                  !isRegistered
                    ? "bg-[#F3F2E7] border-[#E6E8E0] text-[#4B5B56]"
                    : selectedCohort
                      ? "bg-[#084036] border-[#084036] text-[#8EF3B8]"
                      : "bg-[#E7FCEB] border-[#A7EBC0] text-[#084036]"
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                <span>
                  {!isRegistered
                    ? "Guest Preview Tier"
                    : selectedCohort
                      ? tierInfo.tierLabel
                      : "Verified Scholar Tier"}
                </span>
              </span>
            </div>
            <h2 className="font-headline font-medium text-2xl sm:text-3xl text-[#084036] tracking-[-0.02em]">
              Generate your SikshaLive ID Card
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5B56] leading-relaxed">
              {!isRegistered
                ? "Customize and download a free Community Preview pass right away, or sign in to unlock verified Cohort Passes and one-click LinkedIn / X / GitHub sharing."
                : selectedCohort
                  ? `Showing your verified ${selectedCohort.courseTitle} (${selectedCohort.batchTag}) pass—customizable and ready to share across your developer & social profiles.`
                  : "Personalize your Verified Scholar ID Card and share your signed verification pass across LinkedIn, X, GitHub, and Hashnode."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="id-fullname"
                className="block text-xs font-semibold text-[#084036]"
              >
                Your Full Name
              </label>
              <input
                id="id-fullname"
                type="text"
                maxLength={40}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="id-role"
                className="block text-xs font-semibold text-[#084036]"
              >
                Role / Track Title
              </label>
              <input
                id="id-role"
                type="text"
                maxLength={32}
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Cohort Scholar"
                className="w-full px-4 py-2 rounded-xl glass-input text-xs font-medium"
              />
              <div className="flex flex-wrap gap-1 pt-0.5">
                {ROLE_PRESETS.slice(0, 3).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRoleTitle(preset)}
                    className={`text-[10px] px-2 py-0.5 rounded-full border transition ${
                      roleTitle === preset
                        ? "bg-[#084036] text-white border-[#084036]"
                        : "bg-[#FAFBF8] text-[#4B5B56] border-[#E6E8E0] hover:border-[#084036]/40"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="id-cohort"
                className="block text-xs font-semibold text-[#084036]"
              >
                {enrolledCohorts.length > 0
                  ? "Cohort Specialization Pass"
                  : isAdmin
                    ? "Faculty / Batch Tag"
                    : "Membership Tier Tag"}
              </label>
              {enrolledCohorts.length > 0 ? (
                <select
                  id="id-cohort"
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl glass-input text-xs font-semibold text-[#084036] bg-white"
                >
                  {enrolledCohorts.map((c) => (
                    <option key={c.courseId} value={c.courseId}>
                      {c.courseTitle} ({c.batchTag}) — {c.certificateCode ? "Certified" : `${c.progressPct}%`}
                    </option>
                  ))}
                  <option value="">General Verified Scholar (SIKSHA MEMBER)</option>
                </select>
              ) : isAdmin ? (
                <input
                  id="id-cohort"
                  type="text"
                  maxLength={18}
                  value={cohortTag}
                  onChange={(e) => setCohortTag(e.target.value)}
                  placeholder="FACULTY 2026"
                  className="w-full px-4 py-2 rounded-xl glass-input text-xs font-medium uppercase"
                />
              ) : (
                <div className="px-3.5 py-2 rounded-xl bg-[#F3F2E7] border border-[#E6E8E0] text-xs font-semibold text-[#084036] flex items-center justify-between gap-2">
                  <span>{displayCohort}</span>
                  {isRegistered ? (
                    <Link href="/courses" className="text-[10px] text-[#147A65] underline">
                      Enroll for Cohort Pass
                    </Link>
                  ) : (
                    <span className="text-[10px] text-[#6D7D77]">Preview Tier</span>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="id-city"
                className="block text-xs font-semibold text-[#084036]"
              >
                City / Focus Subtitle
              </label>
              <input
                id="id-city"
                type="text"
                maxLength={34}
                value={cityLabel}
                onChange={(e) => setCityLabel(e.target.value)}
                placeholder="India • Live Cohort"
                className="w-full px-4 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#084036]">
                Photo (Optional)
              </span>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F3F2E7] hover:bg-[#E7FCEB] border border-[#E6E8E0] text-xs font-medium text-[#084036] transition"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{photoDataUrl ? "Change Photo" : "Upload Photo"}</span>
                </button>
                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(null)}
                    aria-label="Remove uploaded photo"
                    className="p-2 rounded-xl border border-[#E6E8E0] text-[#4B5B56] hover:text-red-600 hover:bg-red-50 transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Theme & Layout Switchers */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1 border-t border-[#E6E8E0]">
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-[#4B5B56] uppercase tracking-wider">
                Card Theme
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(THEMES) as CardTheme[]).map((key) => {
                  const lockedForGuest = !isRegistered && key === "forest";
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={lockedForGuest}
                      title={
                        lockedForGuest
                          ? "Sign in to unlock Official Deep Forest Scholar Theme"
                          : THEMES[key].label
                      }
                      onClick={() => {
                        if (!lockedForGuest) setTheme(key);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition whitespace-nowrap ${
                        lockedForGuest
                          ? "border-[#E6E8E0] bg-[#F3F2E7] text-[#6D7D77] opacity-65 cursor-not-allowed"
                          : theme === key
                            ? "border-[#084036] bg-[#FAFBF8] text-[#084036] ring-2 ring-[#8EF3B8]"
                            : "border-[#E6E8E0] bg-white text-[#4B5B56] hover:border-[#084036]/40"
                      }`}
                    >
                      <span
                        className={`w-3 h-3 rounded-full border border-black/15 ${THEMES[key].swatch}`}
                      />
                      <span>{THEMES[key].label}</span>
                      {lockedForGuest && <Lock className="w-3 h-3 text-[#6D7D77]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-[#4B5B56] uppercase tracking-wider">
                Format Shape
              </span>
              <div className="inline-flex p-1 rounded-full bg-[#F3F2E7] border border-[#E6E8E0] text-xs">
                <button
                  type="button"
                  onClick={() => setLayout("portrait")}
                  className={`px-3 py-1 rounded-full font-medium transition ${
                    layout === "portrait"
                      ? "bg-[#084036] text-white"
                      : "text-[#4B5B56] hover:text-[#084036]"
                  }`}
                >
                  ID Card
                </button>
                <button
                  type="button"
                  onClick={() => setLayout("landscape")}
                  className={`px-3 py-1 rounded-full font-medium transition ${
                    layout === "landscape"
                      ? "bg-[#084036] text-white"
                      : "text-[#4B5B56] hover:text-[#084036]"
                  }`}
                >
                  Wide Badge
                </button>
              </div>
            </div>
          </div>

          {/* Multi-Format Export Action Row */}
          <div className="pt-2 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#084036] flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#147A65]" />
                <span>Download Your Pass in Any Format</span>
              </span>
              {downloadedFmt && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#147A65]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{downloadedFmt} downloaded</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => downloadRaster("png")}
                className="btn-forest py-2.5 px-3 text-xs gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                onClick={() => downloadRaster("jpeg")}
                className="btn-mint py-2.5 px-3 text-xs gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JPG</span>
              </button>
              <button
                type="button"
                onClick={() => downloadRaster("webp")}
                className="btn-outline-forest py-2.5 px-3 text-xs gap-1.5 bg-white"
              >
                <Download className="w-3.5 h-3.5" />
                <span>WebP</span>
              </button>
              <button
                type="button"
                onClick={downloadSvg}
                className="btn-outline-forest py-2.5 px-3 text-xs gap-1.5 bg-[#FAFBF8]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>SVG</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Live WYSIWYG Canvas Preview */}
        <div
          className={`lg:col-span-6 flex flex-col items-center justify-center rounded-3xl bg-[#F3F2E7] border border-[#E6E8E0] ${
            layout === "portrait" ? "px-5 sm:px-8 pt-0 pb-6" : "p-5 sm:p-8"
          } relative overflow-hidden`}
        >
          <div
            className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#8EF3B8]/35 blur-[80px]"
            aria-hidden="true"
          />
          <div
            className={`relative z-10 w-full ${
              layout === "portrait" ? "max-w-[300px] sm:max-w-[330px]" : "max-w-[490px]"
            } transition-all duration-200`}
          >
            <canvas
              ref={canvasRef}
              aria-label={`Live preview of SikshaLive ID Card for ${displayName}`}
              className="w-full h-auto drop-shadow-[0_22px_36px_rgba(8,64,54,0.28)] block"
            />
          </div>
          <div className="relative z-10 pt-4 flex items-center justify-center gap-3 text-[11px] text-[#4B5B56]">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#147A65]" />
              <span>Instant client-side export</span>
            </span>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                setFullName(initialName || "Siksha Scholar");
                setRoleTitle(initialRole || "Cohort Scholar");
                setSelectedCourseId(enrolledCohorts[0]?.courseId || "");
                setCohortTag(initialCohort || "SIKSHA MEMBER");
                setCityLabel("India • Live Cohort");
                setPhotoDataUrl(null);
              }}
              className="inline-flex items-center gap-1 font-medium text-[#084036] hover:text-[#147A65] transition"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Exclusive Social Meta-Card Sharing (Registered Users Only) */}
      {isRegistered ? (
        <SocialShareToolkit
          className="mt-8"
          heading={`Share Your ${tierInfo.tierLabel} Pass & Verified Meta-Card`}
          subtext="Every platform link points to your tamper-proof verification pass page (/pass/...) featuring your customized visual ID Card Open Graph preview image."
          title={shareDefaults.title}
          defaultCaption={shareDefaults.caption}
          shareUrl={shareDefaults.shareUrl}
          ogImageUrl={shareDefaults.ogImageUrl}
          badgeLabel={shareDefaults.badgeLabel}
          tags={shareDefaults.tags}
          onGetPngBlob={getCanvasPngBlob}
          onResolveShareContext={mintSignedPassLink}
          showOgPreview
          downloadFileName={`sikshalive-id-${slugName}.png`}
        />
      ) : (
        <div className="mt-8 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#084036] text-[#F5C451] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#147A65]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Registered User Exclusive Feature</span>
              </span>
              <h3 className="font-headline font-semibold text-sm text-[#084036]">
                Unlock Verified Scholar Seal &amp; One-Click Social Meta-Card Sharing
              </h3>
              <p className="text-xs text-[#4B5B56] leading-relaxed max-w-2xl">
                Guest visitors can customize and download Community Preview passes freely. Create a free SikshaLive account or sign in to earn your gold Verified Scholar crest, tamper-proof verification link, and personalized LinkedIn / X / GitHub / DEV.to / Hashnode / Notion sharing card.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/login?redirect=/id-card"
              className="btn-outline-forest px-4 py-2 text-xs bg-white"
            >
              Sign In to Unlock
            </Link>
            <Link href="/register" className="btn-forest px-4 py-2 text-xs">
              Create Free Account
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
