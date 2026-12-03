/**
 * @module src/app/api/og/route.tsx
 * @description Edge-rendered dynamic Open Graph (1200x630) PNG card generator powered by Next.js
 * ImageResponse. Renders bespoke two-column visual ID Card mockups for type=idcard and
 * editorial Deep Forest achievement cards for courses, certificates, and scholar profiles.
 */
import { ImageResponse } from "next/og";

export const runtime = "edge";

const OG_SIZE = { width: 1200, height: 630 };

function clampText(text: string | null | undefined, max: number, fallback: string): string {
  const cleaned = (text || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return fallback;
  return cleaned.length > max ? `${cleaned.slice(0, max - 3).trim()}...` : cleaned;
}

function getInitials(name: string): string {
  return (name.trim() || "Siksha Scholar")
    .split(/\s+/)
    .map((p) => p[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const CARD_PALETTES = {
  forest: {
    bg: "#084036",
    fg: "#FFFFFF",
    muted: "#C9E5DC",
    accent: "#8EF3B8",
    accentText: "#084036",
    border: "#1A6354",
    badgeBg: "#12574A",
    avatarBg: "#115C4E",
    avatarFg: "#8EF3B8",
  },
  mint: {
    bg: "#8EF3B8",
    fg: "#084036",
    muted: "#26594D",
    accent: "#084036",
    accentText: "#FFFFFF",
    border: "#5CD38F",
    badgeBg: "#FFFFFF",
    avatarBg: "#FFFFFF",
    avatarFg: "#084036",
  },
  sand: {
    bg: "#F3F2E7",
    fg: "#084036",
    muted: "#4B5B56",
    accent: "#084036",
    accentText: "#8EF3B8",
    border: "#DCDFD2",
    badgeBg: "#E7FCEB",
    avatarBg: "#FFFFFF",
    avatarFg: "#084036",
  },
} as const;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  // Bespoke visual Mini ID Card OG layout when type=idcard
  if (type === "idcard") {
    const rawTheme = searchParams.get("theme");
    const themeKey: keyof typeof CARD_PALETTES =
      rawTheme === "mint" || rawTheme === "sand" ? rawTheme : "forest";
    const cardTheme = CARD_PALETTES[themeKey];
    const isVerified = searchParams.get("verified") === "1";

    const name = clampText(
      searchParams.get("name") || searchParams.get("headline"),
      38,
      "SikshaLive Member"
    );
    const role = clampText(searchParams.get("role"), 32, "Cohort Scholar");
    const cohort = clampText(searchParams.get("cohort"), 24, "COHORT 2026");
    const city = clampText(searchParams.get("city"), 32, "India • Live Cohort");
    const serial = clampText(searchParams.get("serial"), 24, "SL-2026-VERIFIED");
    const tier = clampText(
      searchParams.get("tier"),
      26,
      isVerified ? "VERIFIED SCHOLAR" : "COMMUNITY PREVIEW"
    );
    const footerRight = clampText(
      searchParams.get("fr"),
      60,
      "siksha-live.vercel.app/id-card"
    );
    const initials = getInitials(name);

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#FAFBF8",
            padding: "44px 56px",
            gap: "44px",
          }}
        >
          {/* Left Visual Mini ID Card Replica */}
          <div
            style={{
              width: "400px",
              height: "542px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-start",
              position: "relative",
            }}
          >
            {/* Lanyard Strap Top */}
            <div
              style={{
                width: "46px",
                height: "44px",
                backgroundColor: "#084036",
                borderLeft: "3px solid #8EF3B8",
                borderRight: "3px solid #8EF3B8",
                borderTopLeftRadius: "4px",
                borderTopRightRadius: "4px",
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "30px",
                  height: "16px",
                  borderRadius: "4px",
                  backgroundColor: "#E2E8F0",
                  border: "2px solid #94A3B8",
                  marginBottom: "-8px",
                }}
              />
            </div>

            {/* ID Card Body */}
            <div
              style={{
                width: "380px",
                height: "492px",
                borderRadius: "28px",
                backgroundColor: cardTheme.bg,
                border: `4px solid ${isVerified ? "#F5C451" : cardTheme.border}`,
                padding: "22px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 24px 54px -18px rgba(8, 64, 54, 0.35)",
              }}
            >
              {/* Card Top Brand + Cohort Pill */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "9px",
                      backgroundColor: cardTheme.accent,
                      color: cardTheme.accentText,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "18px",
                      fontWeight: 800,
                    }}
                  >
                    S
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span
                      style={{
                        fontSize: "18px",
                        fontWeight: 700,
                        color: cardTheme.fg,
                        lineHeight: 1.1,
                      }}
                    >
                      SikshaLive
                    </span>
                    <span
                      style={{
                        fontSize: "9px",
                        fontWeight: 700,
                        color: isVerified ? "#F5C451" : cardTheme.muted,
                        letterSpacing: "0.06em",
                      }}
                    >
                      {isVerified ? tier : "COMMUNITY PREVIEW"}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    padding: "5px 11px",
                    borderRadius: "999px",
                    backgroundColor: cardTheme.accent,
                    color: cardTheme.accentText,
                    fontSize: "10px",
                    fontWeight: 800,
                    letterSpacing: "0.05em",
                  }}
                >
                  {cohort}
                </div>
              </div>

              {/* Center Avatar + Seal + Name + Role */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: "118px",
                    height: "118px",
                    borderRadius: "999px",
                    border: `4px solid ${isVerified ? "#F5C451" : cardTheme.accent}`,
                    backgroundColor: cardTheme.avatarBg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "40px",
                    fontWeight: 800,
                    color: cardTheme.avatarFg,
                  }}
                >
                  {initials}
                  {isVerified && (
                    <div
                      style={{
                        position: "absolute",
                        bottom: "-4px",
                        right: "-4px",
                        width: "36px",
                        height: "36px",
                        borderRadius: "999px",
                        backgroundColor: "#F5C451",
                        border: "3px solid #084036",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "17px",
                        fontWeight: 900,
                        color: "#084036",
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M5 13l4 4L19 7"
                          stroke="#084036"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    fontSize: "26px",
                    fontWeight: 700,
                    color: cardTheme.fg,
                    textAlign: "center",
                    lineHeight: 1.15,
                  }}
                >
                  {name}
                </div>

                <div
                  style={{
                    display: "flex",
                    padding: "6px 16px",
                    borderRadius: "999px",
                    backgroundColor: cardTheme.badgeBg,
                    color: themeKey === "forest" ? "#8EF3B8" : "#084036",
                    fontSize: "13px",
                    fontWeight: 700,
                  }}
                >
                  {role}
                </div>

                <div
                  style={{
                    display: "flex",
                    fontSize: "12px",
                    color: cardTheme.muted,
                  }}
                >
                  {city}
                </div>
              </div>

              {/* Card Bottom Serial Strip */}
              <div
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "16px",
                  padding: "12px 16px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontSize: "9px", fontWeight: 700, color: "#147A65" }}>
                    {isVerified ? "VERIFIED PASS SERIAL" : "PREVIEW SERIAL"}
                  </span>
                  <span style={{ fontSize: "15px", fontWeight: 700, color: "#084036" }}>
                    {serial}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    backgroundColor: isVerified ? "#E7FCEB" : "#F3F2E7",
                    border: "1px solid #C6DFCE",
                    color: "#084036",
                    fontSize: "10px",
                    fontWeight: 800,
                  }}
                >
                  {isVerified ? "VERIFIED ID" : "PREVIEW"}
                </div>
              </div>
            </div>
          </div>

          {/* Right Editorial Metadata Panel */}
          <div
            style={{
              flex: 1,
              height: "520px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "18px 0",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    display: "flex",
                    padding: "8px 18px",
                    borderRadius: "999px",
                    backgroundColor: isVerified ? "#084036" : "#E6E8E0",
                    color: isVerified ? "#8EF3B8" : "#084036",
                    fontSize: "14px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                  }}
                >
                  {isVerified ? `${tier} • OFFICIAL ID PASS` : "INTERACTIVE PASS STUDIO"}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: "48px",
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.03em",
                  color: "#084036",
                }}
              >
                {name}
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: "23px",
                  lineHeight: 1.4,
                  color: "#4B5B56",
                }}
              >
                {isVerified
                  ? `${role} in ${cohort}. Cryptographically issued official scholar identity pass on SikshaLive.`
                  : "Customize and download digital learner ID cards in PNG, JPG, WebP, or SVG on SikshaLive."}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "6px" }}>
                <div
                  style={{
                    display: "flex",
                    padding: "9px 16px",
                    borderRadius: "999px",
                    backgroundColor: "#E7FCEB",
                    border: "1px solid #A7EBC0",
                    color: "#084036",
                    fontSize: "15px",
                    fontWeight: 700,
                  }}
                >
                  {role}
                </div>
                <div
                  style={{
                    display: "flex",
                    padding: "9px 16px",
                    borderRadius: "999px",
                    backgroundColor: "#F3F2E7",
                    border: "1px solid #E6E8E0",
                    color: "#084036",
                    fontSize: "15px",
                    fontWeight: 700,
                  }}
                >
                  {cohort}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "2px solid #E6E8E0",
                paddingTop: "20px",
              }}
            >
              <span style={{ fontSize: "16px", fontWeight: 700, color: "#084036" }}>
                {isVerified ? "Tamper-Proof Scholar Registry" : "SikshaLive Digital Identity"}
              </span>
              <span style={{ fontSize: "15px", fontWeight: 700, color: "#147A65" }}>
                {footerRight}
              </span>
            </div>
          </div>
        </div>
      ),
      { ...OG_SIZE }
    );
  }

  // Standard Deep Forest editorial card for certificates, courses, scholar profiles, and homepage
  const kicker = clampText(
    searchParams.get("kicker"),
    56,
    "LIVE COHORT LEARNING INFRASTRUCTURE"
  );

  const headline = clampText(
    searchParams.get("headline"),
    84,
    "Master Real Skills With Verified Live Cohorts"
  );

  const subtitle = clampText(
    searchParams.get("subtitle"),
    150,
    "Structured roadmaps, live masterclasses, proctored assessments, and verifiable credentials."
  );

  const rawPills = searchParams.get("pills");
  const pills = rawPills
    ? rawPills
        .split("|")
        .map((p) => clampText(p, 36, ""))
        .filter(Boolean)
        .slice(0, 4)
    : ["Live + Recorded Tracks", "AI Study Copilot", "Verified Certificates"];

  const footerLeft = clampText(searchParams.get("fl"), 56, "SikshaLive Academic Infrastructure");
  const footerRight = clampText(searchParams.get("fr"), 64, "siksha-live.vercel.app");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#084036",
          color: "#FFFFFF",
          padding: "56px 64px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                backgroundColor: "#8EF3B8",
                color: "#084036",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: 800,
              }}
            >
              S
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "26px", fontWeight: 700, letterSpacing: "-0.02em" }}>
                SikshaLive
              </span>
              <span style={{ fontSize: "14px", color: "#C9E5DC" }}>
                Academic &amp; Career Cohort Platform
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              borderRadius: "999px",
              backgroundColor: "#8EF3B8",
              color: "#084036",
              fontSize: "15px",
              fontWeight: 800,
              letterSpacing: "0.08em",
            }}
          >
            {kicker}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", marginTop: "12px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "52px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              maxWidth: "1020px",
            }}
          >
            {headline}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#C9E5DC",
              maxWidth: "960px",
            }}
          >
            {subtitle}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "8px" }}>
            {pills.map((pill) => (
              <div
                key={pill}
                style={{
                  display: "flex",
                  padding: "10px 18px",
                  borderRadius: "999px",
                  backgroundColor: "#12574A",
                  border: "1px solid #1E7564",
                  color: "#8EF3B8",
                  fontSize: "17px",
                  fontWeight: 600,
                }}
              >
                {pill}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #1A6354",
            paddingTop: "24px",
            width: "100%",
          }}
        >
          <span style={{ fontSize: "17px", color: "#C9E5DC", fontWeight: 600 }}>
            {footerLeft}
          </span>
          <span style={{ fontSize: "17px", color: "#8EF3B8", fontWeight: 700 }}>
            {footerRight}
          </span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
    }
  );
}
