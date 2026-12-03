/**
 * @module src/app/api/og/route.tsx
 * @description Edge-rendered dynamic Open Graph (1200x630) PNG card generator powered by Next.js
 * ImageResponse for shared course pages, verified certificates, scholar profiles, and member ID passes.
 */
import { ImageResponse } from "next/og";

export const runtime = "edge";

const OG_SIZE = { width: 1200, height: 630 };

function clampText(text: string | null | undefined, max: number, fallback: string): string {
  const cleaned = (text || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return fallback;
  return cleaned.length > max ? `${cleaned.slice(0, max - 3).trim()}...` : cleaned;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  // Support shorthand idcard params as well as unified buildOgImagePath params
  const type = searchParams.get("type");
  const isIdCard = type === "idcard";

  const kicker = clampText(
    searchParams.get("kicker"),
    56,
    isIdCard ? "OFFICIAL DIGITAL MEMBER PASS" : "LIVE COHORT LEARNING INFRASTRUCTURE"
  );

  const headline = clampText(
    searchParams.get("headline") || (isIdCard ? searchParams.get("name") : null),
    84,
    isIdCard ? "SikshaLive Member Pass" : "Master Real Skills With Verified Live Cohorts"
  );

  const subtitle = clampText(
    searchParams.get("subtitle") ||
      (isIdCard && searchParams.get("role")
        ? `${searchParams.get("role")} • Issued inside the SikshaLive Member Pass Studio`
        : null),
    150,
    isIdCard
      ? "Customized cohort scholar badge & credential identity pass."
      : "Structured roadmaps, live masterclasses, proctored assessments, and verifiable credentials."
  );

  const rawPills = searchParams.get("pills");
  const pills = rawPills
    ? rawPills
        .split("|")
        .map((p) => clampText(p, 36, ""))
        .filter(Boolean)
        .slice(0, 4)
    : isIdCard
      ? [
          clampText(searchParams.get("cohort"), 26, "COHORT 2026"),
          clampText(searchParams.get("role"), 30, "Cohort Scholar"),
          ...(searchParams.get("serial")
            ? [`Pass: ${clampText(searchParams.get("serial"), 24, "")}`]
            : []),
        ]
      : ["Live + Recorded Tracks", "AI Study Copilot", "Verified Certificates"];

  const footerLeft = clampText(searchParams.get("fl"), 56, "SikshaLive Academic Infrastructure");
  const footerRight = clampText(
    searchParams.get("fr"),
    64,
    isIdCard ? "siksha-live.vercel.app/id-card" : "siksha-live.vercel.app"
  );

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
        {/* Top Row: Brand & Kicker */}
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

        {/* Centerpiece */}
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

        {/* Bottom Verification Footer */}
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
