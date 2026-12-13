/**
 * @module src/components/certificate/MsmeUdyamSeal.tsx
 * @description Refined scalloped gold-and-forest MSME Udyam enterprise registration seal
 * paired with SikshaLive Academy Verified Credential outer rim. Uses lawful corporate
 * guilloche & gear geometry without imitating restricted Government of India emblems.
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
          <circle cx="18" cy="18" r="9.8" stroke="#1E3A5F" strokeWidth="0.8" strokeDasharray="1.8 1.4" />
          <text
            x="18"
            y="19.8"
            textAnchor="middle"
            fill="#1E3A5F"
            fontSize="6.4"
            fontWeight="800"
            letterSpacing="0.4"
            fontFamily="sans-serif"
          >
            MSME
          </text>
        </svg>
        <div className="text-left leading-tight">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#084036]">
            MSME Udyam Registered
          </span>
          <span className="block text-[10px] font-mono text-[#147A65]">
            {cleanUdyam || "SikshaLive • Verified Credential"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center gap-1.5 print:break-inside-avoid">
      <div className="relative w-28 h-28 sm:w-[106px] sm:h-[106px]">
        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm"
          role="img"
          aria-label={
            cleanUdyam
              ? `SikshaLive Academy Verified Credential — MSME Udyam Registration ${cleanUdyam}`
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

          {/* Crisp White Inner Seal Face (Authentic Stamp Aesthetic) */}
          <circle cx="60" cy="60" r="34" fill="#FAFBF8" stroke="url(#msmeGoldGrad)" strokeWidth="1.8" />
          <circle cx="60" cy="60" r="30.2" stroke="#1E3A5F" strokeWidth="0.9" />
          <circle
            cx="60"
            cy="60"
            r="27.2"
            stroke="#1E3A5F"
            strokeWidth="0.6"
            strokeDasharray="1.8 1.4"
            strokeOpacity="0.65"
          />

          {/* Lawful Industrial Cog/Enterprise Emblem Crest (No Restricted Govt Ashoka Emblem) */}
          <circle cx="60" cy="43.5" r="5.2" stroke="#1E3A5F" strokeWidth="1.2" fill="#E9EFF5" />
          <circle cx="60" cy="43.5" r="2.1" fill="#B88B1E" />
          <line x1="50" y1="43.5" x2="53.5" y2="43.5" stroke="#1E3A5F" strokeWidth="1" />
          <line x1="66.5" y1="43.5" x2="70" y2="43.5" stroke="#1E3A5F" strokeWidth="1" />

          {/* Clean Crisp MSME & Udyam Enterprise Typography */}
          <text
            x="60"
            y="59.5"
            textAnchor="middle"
            fill="#1E3A5F"
            fontSize="12.8"
            fontWeight="900"
            letterSpacing="0.8"
            fontFamily="Georgia, serif"
          >
            MSME
          </text>
          <line x1="39" y1="62.8" x2="81" y2="62.8" stroke="#B88B1E" strokeWidth="0.9" />
          <text
            x="60"
            y="70"
            textAnchor="middle"
            fill="#084036"
            fontSize="5.1"
            fontWeight="800"
            letterSpacing="0.65"
            fontFamily="sans-serif"
          >
            UDYAM REGISTERED
          </text>
          <text
            x="60"
            y="77.2"
            textAnchor="middle"
            fill="#4B5B56"
            fontSize="4.1"
            fontWeight="700"
            letterSpacing="0.5"
            fontFamily="sans-serif"
          >
            GOVT. OF INDIA PORTAL
          </text>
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
