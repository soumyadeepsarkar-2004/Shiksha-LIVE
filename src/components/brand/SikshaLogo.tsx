/**
 * @module src/components/brand/SikshaLogo.tsx
 * @description Master Consistent Brand Logo for SikshaLive across all surfaces.
 * Aligns with Google Stitch design system tokens (Deep Midnight #070235, Royal Blue #0056D2, Indigo #1E1B4B, Accent Amber #D97706).
 */
import Link from "next/link";
import { GraduationCap, Sparkles } from "lucide-react";

interface SikshaLogoProps {
  variant?: "light" | "dark" | "white";
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  badge?: string;
  href?: string;
  asLink?: boolean;
  className?: string;
}

export default function SikshaLogo({
  variant = "light",
  size = "md",
  subtitle,
  badge,
  href = "/",
  asLink = true,
  className = "",
}: SikshaLogoProps) {
  // Sizing tokens
  const iconBoxSize =
    size === "sm"
      ? "w-7 h-7 rounded-lg"
      : size === "lg"
      ? "w-11 h-11 rounded-2xl"
      : "w-9 h-9 rounded-xl";

  const iconSize =
    size === "sm" ? "w-3.5 h-3.5" : size === "lg" ? "w-5 h-5" : "w-4 h-4";

  const brandTextSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  const badgeTextSize = size === "sm" ? "text-[8px]" : "text-[9px]";

  // Palette variant tokens
  const isDark = variant === "dark" || variant === "white";

  const content = (
    <div className={`inline-flex items-center space-x-2.5 group select-none ${className}`}>
      {/* Brand Emblem Squircle */}
      <div
        className={`${iconBoxSize} bg-gradient-to-tr from-[#070235] via-[#1E1B4B] to-[#0056D2] text-white flex items-center justify-center shadow-sm ring-1 ring-white/10 group-hover:scale-105 transition-transform shrink-0 relative overflow-hidden`}
      >
        {/* Subtle background glow */}
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-amber-400/30 rounded-full blur-xs pointer-events-none" />
        <GraduationCap className={`${iconSize} text-white`} />
        {/* Live micro-dot on emblem */}
        <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400 ring-1 ring-white/60" />
      </div>

      {/* Brand Typography & Wordmark */}
      <div className="flex flex-col text-left">
        <div className="flex items-center space-x-1.5 leading-none">
          <span
            className={`font-headline font-black tracking-tight ${brandTextSize} ${
              isDark ? "text-white" : "text-[#070235]"
            }`}
          >
            Siksha
            <span className="text-[#0056D2] group-hover:text-[#4F46E5] transition-colors">
              Live
            </span>
          </span>

          {/* Pulse Live Dot */}
          <span className="relative flex h-2 w-2 mb-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600" />
          </span>

          {/* Optional Badge (e.g. STUDIO, PORTAL) */}
          {badge && (
            <span
              className={`font-headline font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${badgeTextSize} ${
                isDark
                  ? "bg-white/15 text-amber-300 border border-white/20"
                  : "bg-[#EBF3FF] text-[#0056D2] border border-[#0056D2]/30"
              }`}
            >
              {badge}
            </span>
          )}
        </div>

        {/* Optional Subtitle */}
        {subtitle && (
          <span
            className={`font-semibold tracking-wider uppercase text-[10px] mt-0.5 leading-none ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );

  if (!asLink) {
    return content;
  }

  return (
    <Link href={href} className="inline-flex shrink-0">
      {content}
    </Link>
  );
}
