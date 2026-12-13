/**
 * @module src/components/certificate/MsmeUdyamSeal.tsx
 * @description Refined scalloped gold-and-navy MSME Udyam enterprise registration seal
 * framed by the SikshaLive Academy Verified Credential outer ring. Uses crisp archival
 * typography ("Micro, Small & Medium Enterprises • MSME • Udyam Regd.") without any
 * restricted Government of India Ashoka National Emblem.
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

export default function MsmeUdyamSeal({
  udyamNumber,
  variant = "medallion",
}: MsmeUdyamSealProps) {
  const cleanUdyam = udyamNumber?.trim() || "";

  if (variant === "badge") {
    return (
      <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white border border-[#C59B27]/50 shadow-xs">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 shrink-0"
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="16.5" fill="#1E3A5F" stroke="#C59B27" strokeWidth="1.4" />
          <circle cx="18" cy="18" r="13.2" fill="#FAFBF8" stroke="#C59B27" strokeWidth="0.8" />
          <circle
            cx="18"
            cy="18"
            r="10.2"
            stroke="#1E3A5F"
            strokeWidth="0.7"
            strokeDasharray="1.6 1.2"
          />
          <text
            x="18"
            y="19.8"
            textAnchor="middle"
            fill="#1E3A5F"
            fontSize="6.4"
            fontWeight="900"
            letterSpacing="0.4"
            fontFamily="Georgia, serif"
          >
            MSME
          </text>
        </svg>
        <div className="text-left leading-tight">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#084036]">
            MSME Udyam Registered
          </span>
          <span className="block text-[10px] font-mono text-[#147A65]">
            {cleanUdyam || "Micro, Small & Medium Enterprise"}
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
              ? `SikshaLive Academy Verified Credential — MSME Udyam Registered Enterprise ${cleanUdyam}`
              : "SikshaLive Academy Verified Credential — MSME Udyam Registered Enterprise"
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
            <path id="msmeInnerTopArc" d="M 33,60 A 27,27 0 1,1 87,60" />
            <path id="msmeInnerBotArc" d="M 33,61 A 27,27 0 0,0 87,61" />
          </defs>

          {/* Outer Serrated Embossed Gold Rosette Rim */}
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

          {/* Outer Ring Text: SikshaLive Academy • Verified Credential */}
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

          {/* Crisp Parchment Inner MSME Seal Face (Lawful Non-Emblem Enterprise Stamp) */}
          <circle cx="60" cy="60" r="34.5" fill="#FAFBF8" stroke="url(#msmeGoldGrad)" strokeWidth="1.8" />
          <circle cx="60" cy="60" r="31.2" stroke="#1E3A5F" strokeWidth="0.85" />
          <circle
            cx="60"
            cy="60"
            r="22.8"
            stroke="#1E3A5F"
            strokeWidth="0.55"
            strokeOpacity="0.35"
          />

          {/* Curved Inner Enterprise Registration Text (Zero National Emblem) */}
          <text
            fill="#1E3A5F"
            fontSize="3.45"
            fontWeight="700"
            letterSpacing="0.55"
            fontFamily="sans-serif"
          >
            <textPath href="#msmeInnerTopArc" startOffset="50%" textAnchor="middle">
              MICRO, SMALL &amp; MEDIUM ENTERPRISES
            </textPath>
          </text>

          <text
            fill="#147A65"
            fontSize="3.7"
            fontWeight="800"
            letterSpacing="0.9"
            fontFamily="sans-serif"
          >
            <textPath href="#msmeInnerBotArc" startOffset="50%" textAnchor="middle">
              UDYAM REGISTERED
            </textPath>
          </text>

          {/* Authoritative Framed Centerpiece MSME Monogram */}
          <line x1="41" y1="50.5" x2="79" y2="50.5" stroke="#B88B1E" strokeWidth="0.85" />
          <text
            x="60"
            y="64"
            textAnchor="middle"
            fill="#1E3A5F"
            fontSize="13.5"
            fontWeight="900"
            letterSpacing="0.9"
            fontFamily="Georgia, serif"
          >
            MSME
          </text>
          <line x1="41" y1="68.5" x2="79" y2="68.5" stroke="#B88B1E" strokeWidth="0.85" />
          <circle cx="38" cy="59.8" r="1.15" fill="#B88B1E" />
          <circle cx="82" cy="59.8" r="1.15" fill="#B88B1E" />
        </svg>
      </div>

      <div className="space-y-0.5">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#C59B27]/45 text-[9.5px] font-bold uppercase tracking-wider text-[#084036]">
          MSME Udyam Seal
        </span>
        {cleanUdyam && (
          <span className="block text-[9.5px] font-mono font-semibold text-[#147A65]">
            {cleanUdyam}
          </span>
        )}
      </div>
    </div>
  );
}
