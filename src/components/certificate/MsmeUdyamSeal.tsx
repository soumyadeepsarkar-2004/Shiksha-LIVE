/**
 * @module src/components/certificate/MsmeUdyamSeal.tsx
 * @description Archival custom vector seal for SikshaLive MSME (Udyam) Registered Issuer credentials.
 * Uses geometric guilloche & shield motifs (without restricted state emblems) for print-sharp PDF export.
 */

interface MsmeUdyamSealProps {
  udyamNumber?: string | null;
  variant?: "medallion" | "badge";
}

export default function MsmeUdyamSeal({
  udyamNumber,
  variant = "medallion",
}: MsmeUdyamSealProps) {
  if (variant === "badge") {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#C59B27]/40 shadow-xs">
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
            r="11.5"
            stroke="#8EF3B8"
            strokeWidth="0.9"
            strokeDasharray="2 1.5"
          />
          <path
            d="M16 7.5L22.5 10.4V15.6C22.5 19.7 19.7 23.3 16 24.5C12.3 23.3 9.5 19.7 9.5 15.6V10.4L16 7.5Z"
            fill="#147A65"
            stroke="#8EF3B8"
            strokeWidth="1"
          />
          <path
            d="M13.2 16L15.1 17.9L19.1 13.9"
            stroke="#8EF3B8"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="text-left leading-tight">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#084036]">
            MSME Udyam Seal
          </span>
          <span className="block text-[10px] font-mono text-[#147A65]">
            {udyamNumber || "Registered EdTech Issuer"}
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
          className="w-full h-full drop-shadow-sm"
          role="img"
          aria-label={
            udyamNumber
              ? `MSME Udyam Registered Issuer Seal ${udyamNumber}`
              : "MSME Udyam Registered Issuer Seal"
          }
        >
          {/* Outer Scalloped Gold/Forest Rim */}
          <circle cx="60" cy="60" r="56" fill="#FAFBF8" stroke="#C59B27" strokeWidth="2.2" />
          <circle
            cx="60"
            cy="60"
            r="51.5"
            stroke="#084036"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
          {/* Deep Forest Seal Ring */}
          <circle cx="60" cy="60" r="46" fill="#084036" />
          <circle cx="60" cy="60" r="35.5" fill="#FAFBF8" stroke="#8EF3B8" strokeWidth="1.4" />

          {/* Circular Arc Text Paths */}
          <defs>
            <path id="msmeSealTopArc" d="M 20,60 A 40,40 0 1,1 100,60" />
            <path id="msmeSealBottomArc" d="M 24,64 A 36,36 0 0,0 96,64" />
          </defs>

          <text
            fill="#8EF3B8"
            fontSize="6.7"
            fontWeight="700"
            letterSpacing="1.8"
            fontFamily="sans-serif"
          >
            <textPath href="#msmeSealTopArc" startOffset="50%" textAnchor="middle">
              MSME • UDYAM REGD
            </textPath>
          </text>

          {/* Subtle Inner Shield Crest */}
          <path
            d="M60 32L76 38.5V51.5C76 62.2 69.2 71.2 60 74.5C50.8 71.2 44 62.2 44 51.5V38.5L60 32Z"
            fill="#E7FCEB"
            stroke="#147A65"
            strokeWidth="1.5"
          />
          <text
            x="60"
            y="53"
            textAnchor="middle"
            fill="#084036"
            fontSize="11.5"
            fontWeight="800"
            letterSpacing="0.8"
            fontFamily="sans-serif"
          >
            MSME
          </text>
          <text
            x="60"
            y="62.5"
            textAnchor="middle"
            fill="#147A65"
            fontSize="6.5"
            fontWeight="700"
            letterSpacing="1.2"
            fontFamily="sans-serif"
          >
            VERIFIED
          </text>

          {/* Lower Gold Banner inside ring */}
          <rect x="33" y="76" width="54" height="12" rx="6" fill="#C59B27" />
          <text
            x="60"
            y="84.3"
            textAnchor="middle"
            fill="#084036"
            fontSize="6.6"
            fontWeight="800"
            letterSpacing="1"
            fontFamily="sans-serif"
          >
            SIKSHALIVE
          </text>
        </svg>
      </div>

      <div className="space-y-0.5">
        <span className="inline-block px-2 py-0.5 rounded-full bg-[#F3F2E7] border border-[#C59B27]/40 text-[9.5px] font-bold uppercase tracking-wider text-[#084036]">
          MSME (Udyam) Official Seal
        </span>
        {udyamNumber && (
          <span className="block text-[9.5px] font-mono font-semibold text-[#147A65]">
            {udyamNumber}
          </span>
        )}
      </div>
    </div>
  );
}
