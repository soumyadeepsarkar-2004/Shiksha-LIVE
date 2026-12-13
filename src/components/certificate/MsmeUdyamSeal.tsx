/**
 * @module src/components/certificate/MsmeUdyamSeal.tsx
 * @description Archival SikshaLive corporate emboss seal for verified completion certificates
 * and public verification pages. Displays lawful MSME Udyam enterprise registration metadata
 * without imitating restricted government or Ministry of MSME emblems.
 */

interface MsmeUdyamSealProps {
  udyamNumber?: string | null;
  variant?: "medallion" | "badge";
}

export default function MsmeUdyamSeal({
  udyamNumber,
  variant = "medallion",
}: MsmeUdyamSealProps) {
  const cleanUdyam = udyamNumber?.trim() || "";

  if (variant === "badge") {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#C59B27]/45 shadow-xs">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5 shrink-0"
          aria-hidden="true"
        >
          <circle cx="16" cy="16" r="14.5" fill="#084036" stroke="#C59B27" strokeWidth="1.5" />
          <circle
            cx="16"
            cy="16"
            r="11.2"
            stroke="#8EF3B8"
            strokeWidth="0.9"
            strokeDasharray="2 1.5"
          />
          <text
            x="16"
            y="19.5"
            textAnchor="middle"
            fill="#8EF3B8"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="Georgia, serif"
          >
            S
          </text>
        </svg>
        <div className="text-left leading-tight">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#084036]">
            SikshaLive Official Registry
          </span>
          <span className="block text-[10px] font-mono text-[#147A65]">
            {cleanUdyam ? `Udyam Reg: ${cleanUdyam}` : "Udyam Registered Enterprise"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center gap-1.5 print:break-inside-avoid">
      <div className="relative w-24 h-24 sm:w-[92px] sm:h-[92px]">
        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-xs"
          role="img"
          aria-label={
            cleanUdyam
              ? `SikshaLive Official Corporate Seal — Udyam Registration ${cleanUdyam}`
              : "SikshaLive Official Corporate Credential Seal"
          }
        >
          {/* Scalloped Rosette Gold & Forest Border */}
          <circle cx="60" cy="60" r="56" fill="#FAFBF8" stroke="#C59B27" strokeWidth="1.8" />
          <circle
            cx="60"
            cy="60"
            r="52"
            stroke="#C59B27"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />
          <circle cx="60" cy="60" r="46.5" fill="#084036" />
          <circle cx="60" cy="60" r="34.5" fill="#FAFBF8" stroke="#C59B27" strokeWidth="1.2" />
          <circle cx="60" cy="60" r="31.5" stroke="#084036" strokeWidth="0.6" strokeOpacity="0.25" />

          {/* Curved Emboss Typography (Platform Identity, No Fake Govt Stamp) */}
          <defs>
            <path id="sikshaSealTopArc" d="M 19,60 A 41,41 0 1,1 101,60" />
            <path id="sikshaSealBottomArc" d="M 20,62 A 40,40 0 0,0 100,62" />
          </defs>

          <text
            fill="#F3F2E7"
            fontSize="6.4"
            fontWeight="700"
            letterSpacing="2.1"
            fontFamily="sans-serif"
          >
            <textPath href="#sikshaSealTopArc" startOffset="50%" textAnchor="middle">
              SIKSHALIVE • ACADEMY
            </textPath>
          </text>

          <text
            fill="#8EF3B8"
            fontSize="5.8"
            fontWeight="700"
            letterSpacing="1.8"
            fontFamily="sans-serif"
          >
            <textPath href="#sikshaSealBottomArc" startOffset="50%" textAnchor="middle">
              VERIFIED CREDENTIAL
            </textPath>
          </text>

          {/* Architectural Fine-Line Crest & Monogram */}
          <polygon
            points="60,34 80,45.5 80,68.5 60,80 40,68.5 40,45.5"
            fill="#F3F2E7"
            stroke="#C59B27"
            strokeWidth="1.3"
          />
          <text
            x="60"
            y="65.5"
            textAnchor="middle"
            fill="#084036"
            fontSize="24"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            S
          </text>
          <circle cx="60" cy="83.5" r="2" fill="#C59B27" />
        </svg>
      </div>

      <div className="space-y-0.5">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F3F2E7] border border-[#C59B27]/40 text-[9.5px] font-bold uppercase tracking-wider text-[#084036]">
          Authorized Corporate Seal
        </span>
        <span className="block text-[9.5px] font-mono font-semibold text-[#147A65]">
          {cleanUdyam ? `Udyam: ${cleanUdyam}` : "Registered MSME Enterprise"}
        </span>
      </div>
    </div>
  );
}
