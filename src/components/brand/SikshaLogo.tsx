/**
 * @module src/components/brand/SikshaLogo.tsx
 * @description Master Consistent Brand Logo for SikshaLive across Platform, Certificates, and YouTube.
 * Features the custom Academic Crest + Live Broadcast Spark emblem in Deep Forest (#084036) & Fresh Mint (#8EF3B8).
 */
import Link from "next/link";

interface SikshaLogoProps {
  variant?: "light" | "dark" | "white";
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  badge?: string;
  href?: string;
  asLink?: boolean;
  className?: string;
}

/**
 * Custom geometric SikshaLive emblem combining an academic open-book/mortarboard chevron
 * with a crisp live-broadcast play diamond for 1:1 consistency across web & YouTube.
 */
export function SikshaBrandMark({
  variant = "light",
  className = "w-5 h-5",
}: {
  variant?: "light" | "dark" | "white";
  className?: string;
}) {
  const isDarkSurface = variant === "dark" || variant === "white";
  const strokeMain = isDarkSurface ? "#084036" : "#8EF3B8";
  const accentFill = isDarkSurface ? "#084036" : "#FFFFFF";

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Mortarboard Canopy / Academic Crest */}
      <path
        d="M20 7L34 14L20 21L6 14L20 7Z"
        fill={strokeMain}
      />
      {/* Open Cohort Pages / Lower Wing */}
      <path
        d="M10.5 18.8V25.2C10.5 26.8 14.7 29.5 20 29.5C25.3 29.5 29.5 26.8 29.5 25.2V18.8L20 23.6L10.5 18.8Z"
        fill={strokeMain}
        fillOpacity="0.9"
      />
      {/* Live Broadcast Play Triangle Cutout / Accent */}
      <path
        d="M18.2 11.4L23.4 14L18.2 16.6V11.4Z"
        fill={isDarkSurface ? "#8EF3B8" : "#084036"}
      />
      {/* Broadcast Pulse Node */}
      <circle cx="32.5" cy="24.5" r="2.2" fill={accentFill} />
    </svg>
  );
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
  const iconBoxSize =
    size === "sm"
      ? "w-7 h-7 rounded-lg"
      : size === "lg"
      ? "w-11 h-11 rounded-2xl"
      : "w-9 h-9 rounded-xl";

  const iconSize =
    size === "sm" ? "w-4 h-4" : size === "lg" ? "w-7 h-7" : "w-5 h-5";

  const brandTextSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  const badgeTextSize = size === "sm" ? "text-[8px]" : "text-[9px]";

  const isDark = variant === "dark" || variant === "white";

  const content = (
    <div className={`inline-flex items-center space-x-2.5 group select-none ${className}`}>
      {/* Brand Emblem Squircle */}
      <div
        className={`${iconBoxSize} ${
          isDark
            ? "bg-[#8EF3B8] ring-1 ring-white/20"
            : "bg-[#084036] ring-1 ring-[#084036]/10"
        } flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0 relative overflow-hidden`}
      >
        <SikshaBrandMark variant={variant} className={iconSize} />
      </div>

      {/* Brand Typography & Wordmark */}
      <div className="flex flex-col text-left">
        <div className="flex items-center space-x-1.5 leading-none">
          <span
            className={`font-headline font-semibold tracking-tight ${brandTextSize} ${
              isDark ? "text-white" : "text-[#084036]"
            }`}
          >
            Siksha
            <span className={isDark ? "text-[#8EF3B8]" : "text-[#147A65]"}>
              Live
            </span>
          </span>

          {badge && (
            <span
              className={`font-headline font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full whitespace-nowrap ${badgeTextSize} ${
                isDark
                  ? "bg-[#8EF3B8]/20 text-[#8EF3B8] border border-[#8EF3B8]/30"
                  : "bg-[#8EF3B8]/55 text-[#084036] border border-[#084036]/10"
              }`}
            >
              {badge}
            </span>
          )}
        </div>

        {subtitle && (
          <span
            className={`font-medium tracking-wider uppercase text-[10px] mt-0.5 leading-none whitespace-nowrap ${
              isDark ? "text-[#B6D6CC]" : "text-[#4B5B56]"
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
