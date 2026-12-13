/**
 * @module src/components/certificate/MsmeUdyamSeal.tsx
 * @description Authentic two-tone cerulean/cobalt blue MSME modular geometric wordmark seal
 * ("Micro, Small & Medium Enterprises • UDYAM REGISTERED") framed inside the SikshaLive Academy
 * Verified Credential gold rosette outer ring, strictly omitting restricted Govt. Ashoka emblems.
 */

interface MsmeUdyamSealProps {
  udyamNumber?: string | null;
  variant?: "medallion" | "badge";
}

function buildScallopedRimPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  teeth: number
): string {
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a1 = (i / teeth) * Math.PI * 2;
    const aMid = ((i + 0.5) / teeth) * Math.PI * 2;
    const x1 = cx + innerR * Math.cos(a1);
    const y1 = cy + innerR * Math.sin(a1);
    const xMid = cx + outerR * Math.cos(aMid);
    const yMid = cy + outerR * Math.sin(aMid);
    const a2 = ((i + 1) / teeth) * Math.PI * 2;
    const x2 = cx + innerR * Math.cos(a2);
    const y2 = cy + innerR * Math.sin(a2);
    parts.push(
      i === 0 ? `M ${x1.toFixed(2)} ${y1.toFixed(2)}` : `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
      `Q ${xMid.toFixed(2)} ${yMid.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`
    );
  }
  parts.push("Z");
  return parts.join(" ");
}

const OUTER_ROSETTE_PATH = buildScallopedRimPath(60, 60, 58, 54.2, 32);

/**
 * Custom vector letterforms matching the iconic squat modular geometric MSME display wordmark
 * (`100x26` coordinate box): slotted rounded-top M, low-profile S, second M, and slotted E.
 */
function MsmeWordmarkPaths({ fill = "#124E96" }: { fill?: string }) {
  return (
    <g fill={fill}>
      {/* M (1) */}
      <path d="M 0 26 L 0 6 A 6 6 0 0 1 6 0 L 16 0 A 6 6 0 0 1 22 6 L 22 26 L 16.6 26 L 16.6 8.5 A 1.5 1.5 0 0 0 13.6 8.5 L 13.6 26 L 8.4 26 L 8.4 8.5 A 1.5 1.5 0 0 0 5.4 8.5 L 5.4 26 Z" />
      {/* S */}
      <path d="M 25.5 6 A 6 6 0 0 1 31.5 0 L 48.5 0 L 48.5 6.6 L 33.5 6.6 A 1.6 1.6 0 0 0 33.5 9.8 L 48.5 9.8 L 48.5 20 A 6 6 0 0 1 42.5 26 L 25.5 26 L 25.5 19.4 L 40.5 19.4 A 1.6 1.6 0 0 0 40.5 16.2 L 25.5 16.2 Z" />
      {/* M (2) */}
      <path d="M 52 26 L 52 6 A 6 6 0 0 1 58 0 L 68 0 A 6 6 0 0 1 74 6 L 74 26 L 68.6 26 L 68.6 8.5 A 1.5 1.5 0 0 0 65.6 8.5 L 65.6 26 L 60.4 26 L 60.4 8.5 A 1.5 1.5 0 0 0 57.4 8.5 L 57.4 26 Z" />
      {/* E */}
      <path d="M 77.5 6 A 6 6 0 0 1 83.5 0 L 99.5 0 L 99.5 6.6 L 85.2 6.6 A 1.6 1.6 0 0 0 85.2 9.8 L 99.5 9.8 L 99.5 16.2 L 85.2 16.2 A 1.6 1.6 0 0 0 85.2 19.4 L 99.5 19.4 L 99.5 26 L 83.5 26 A 6 6 0 0 1 77.5 20 Z" />
    </g>
  );
}

export default function MsmeUdyamSeal({
  udyamNumber,
  variant = "medallion",
}: MsmeUdyamSealProps) {
  const cleanUdyam = udyamNumber?.trim() || "";

  if (variant === "badge") {
    return (
      <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white border border-[#124E96]/35 shadow-xs">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 shrink-0"
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="16.2" fill="#74B4E6" stroke="#124E96" strokeWidth="1.5" />
          <line x1="7.5" y1="14.2" x2="28.5" y2="14.2" stroke="#124E96" strokeWidth="0.9" />
          <g transform="translate(7.5, 16.2) scale(0.21)">
            <MsmeWordmarkPaths fill="#124E96" />
          </g>
        </svg>
        <div className="text-left leading-tight">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#084036]">
            MSME Udyam Registered
          </span>
          <span className="block text-[10px] font-mono text-[#124E96]">
            {cleanUdyam || "Micro, Small & Medium Enterprises"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center gap-1.5 print:break-inside-avoid">
      <div className="relative w-28 h-28 sm:w-[108px] sm:h-[108px]">
        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm"
          role="img"
          aria-label={
            cleanUdyam
              ? `SikshaLive Academy Verified Credential — MSME Udyam Registered ${cleanUdyam}`
              : "SikshaLive Academy Verified Credential — MSME Udyam Registered"
          }
        >
          <defs>
            <linearGradient id="msmeGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#DFBA52" />
              <stop offset="50%" stopColor="#B88B1E" />
              <stop offset="100%" stopColor="#E6C66A" />
            </linearGradient>
            <linearGradient id="msmeRoyalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#084036" />
              <stop offset="100%" stopColor="#12384C" />
            </linearGradient>
            <path id="sikshaOuterTopArc" d="M 18,60 A 42,42 0 1,1 102,60" />
            <path id="sikshaOuterBotArc" d="M 18,61 A 42,42 0 0,0 102,61" />
            <path id="msmeSkyTopArc" d="M 33,60 A 27,27 0 1,1 87,60" />
            <path id="msmeSkyBotArc" d="M 31.5,61 A 28.5,28.5 0 0,0 88.5,61" />
          </defs>

          {/* Outer Serrated Gold Rosette Rim + SikshaLive Academy Ring */}
          <path d={OUTER_ROSETTE_PATH} fill="url(#msmeGoldGrad)" />
          <circle cx="60" cy="60" r="51.5" fill="url(#msmeRoyalGrad)" stroke="#FAFBF8" strokeWidth="1" />
          <circle
            cx="60"
            cy="60"
            r="49"
            stroke="#DFBA52"
            strokeWidth="0.7"
            strokeOpacity="0.65"
            strokeDasharray="2 1.8"
          />

          <text
            fill="#FAFBF8"
            fontSize="5.4"
            fontWeight="700"
            letterSpacing="1.65"
            fontFamily="sans-serif"
          >
            <textPath href="#sikshaOuterTopArc" startOffset="50%" textAnchor="middle">
              SIKSHALIVE ACADEMY
            </textPath>
          </text>
          <text
            fill="#8EF3B8"
            fontSize="5.1"
            fontWeight="700"
            letterSpacing="1.35"
            fontFamily="sans-serif"
          >
            <textPath href="#sikshaOuterBotArc" startOffset="50%" textAnchor="middle">
              VERIFIED CREDENTIAL
            </textPath>
          </text>

          {/* Two-Tone Cerulean / Cobalt Blue MSME Disc (No Restricted Govt Ashoka Emblem) */}
          <circle cx="60" cy="60" r="34.5" fill="#74B4E6" stroke="#124E96" strokeWidth="1.5" />

          {/* Top Arc inside Blue Disc */}
          <text
            fill="#124E96"
            fontSize="4.6"
            fontWeight="800"
            letterSpacing="0.85"
            fontFamily="'Helvetica Neue', Helvetica, Arial, sans-serif"
          >
            <textPath href="#msmeSkyTopArc" startOffset="50%" textAnchor="middle">
              UDYAM REGISTERED
            </textPath>
          </text>

          {/* Condensed Grotesque Title Case Bottom Arc matching official lockup */}
          <text
            fill="#124E96"
            fontSize="3.85"
            fontWeight="700"
            letterSpacing="0.1"
            fontFamily="'Arial Narrow', 'Helvetica Condensed', Helvetica, Arial, sans-serif"
          >
            <textPath href="#msmeSkyBotArc" startOffset="50%" textAnchor="middle">
              Micro, Small &amp; Medium Enterprises
            </textPath>
          </text>

          {/* Thin Horizontal Rule + Authentic Modular Geometric MSME Wordmark */}
          <line x1="36.5" y1="51.2" x2="83.5" y2="51.2" stroke="#124E96" strokeWidth="1.05" />
          <g transform="translate(36.5, 54) scale(0.47)">
            <MsmeWordmarkPaths fill="#124E96" />
          </g>
        </svg>
      </div>

      <div className="space-y-0.5">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#124E96]/35 text-[9.5px] font-bold uppercase tracking-wider text-[#084036]">
          MSME Udyam Seal
        </span>
        {cleanUdyam && (
          <span className="block text-[9.5px] font-mono font-semibold text-[#124E96]">
            {cleanUdyam}
          </span>
        )}
      </div>
    </div>
  );
}
