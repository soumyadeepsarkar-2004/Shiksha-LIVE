/**
 * @module src/lib/course-cover-artwork.ts
 * @description Studio-grade borderless 16:9 vector cover synthesizer for SikshaLive courses.
 * Renders topic-aware abstract scientific/academic illustrations with ZERO baked text so
 * covers remain crisp, uncropped, and harmonious across hero, catalog, detail, and dashboard layouts.
 */

export type CoverThemeKey =
  | "chemistry"
  | "physics"
  | "math"
  | "code"
  | "biology"
  | "cohort";

export interface CoverArtPalette {
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  glowA: string;
  glowB: string;
  stroke: string;
  accent: string;
}

export interface CustomArtDirection {
  theme?: CoverThemeKey;
  palette?: Partial<CoverArtPalette>;
  ringOffsetX?: number;
  ringOffsetY?: number;
  seedOffset?: number;
}

const PALETTES: CoverArtPalette[] = [
  {
    bgStart: "#06332B",
    bgMid: "#0B4D41",
    bgEnd: "#136F5D",
    glowA: "#8EF3B8",
    glowB: "#3ED598",
    stroke: "#B8F9D2",
    accent: "#F4D58D",
  },
  {
    bgStart: "#08363D",
    bgMid: "#0E5258",
    bgEnd: "#157372",
    glowA: "#7CE8C5",
    glowB: "#8EF3B8",
    stroke: "#C7F9E5",
    accent: "#FFD180",
  },
  {
    bgStart: "#0A392E",
    bgMid: "#125847",
    bgEnd: "#1A7A62",
    glowA: "#9CF6C3",
    glowB: "#5BE0A8",
    stroke: "#D4FCE4",
    accent: "#F7DFA0",
  },
  {
    bgStart: "#0B3238",
    bgMid: "#0F4B50",
    bgEnd: "#1B6B68",
    glowA: "#8EF3B8",
    glowB: "#59C3C3",
    stroke: "#B9F6E8",
    accent: "#F5CA7B",
  },
];

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function cleanHex(color: string | undefined, fallback: string): string {
  return color && HEX_COLOR_RE.test(color.trim()) ? color.trim() : fallback;
}

export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function inferCoverTheme(text: string): CoverThemeKey {
  const lower = text.toLowerCase();
  if (
    /(chem|organic|inorganic|molec|atom|react|thermo|polymer|bond|acid|alkane|spectro)/.test(
      lower
    )
  ) {
    return "chemistry";
  }
  if (
    /(phys|optic|wave|quantum|electro|magnet|kinemat|mech|astro|gravity|circuit)/.test(
      lower
    )
  ) {
    return "physics";
  }
  if (
    /(math|calc|algebr|matrix|integra|vector|probab|stat|trigo|geomet|discrete)/.test(
      lower
    )
  ) {
    return "math";
  }
  if (
    /(code|coding|python|java|javascript|typescript|react|next|web|dsa|algo|ai|ml|data|sql|dev|cloud|system)/.test(
      lower
    )
  ) {
    return "code";
  }
  if (/(bio|genet|cell|dna|botany|zool|anat|eco|med|neet|micro)/.test(lower)) {
    return "biology";
  }
  return "cohort";
}

function renderMotifLayer(theme: CoverThemeKey, p: CoverArtPalette, seed: number): string {
  const rot = (seed % 24) - 12;
  const shiftX = ((seed >> 4) % 40) - 20;
  const shiftY = ((seed >> 8) % 30) - 15;

  switch (theme) {
    case "chemistry":
      return `
        <g transform="translate(${800 + shiftX}, ${450 + shiftY}) rotate(${rot})" fill="none">
          <ellipse cx="0" cy="0" rx="340" ry="118" stroke="${p.glowA}" stroke-opacity="0.28" stroke-width="2.5" transform="rotate(-24)" />
          <ellipse cx="0" cy="0" rx="340" ry="118" stroke="${p.stroke}" stroke-opacity="0.22" stroke-width="2.5" transform="rotate(36)" />
          <ellipse cx="0" cy="0" rx="340" ry="118" stroke="${p.accent}" stroke-opacity="0.24" stroke-width="2" transform="rotate(96)" />
          <polygon points="0,-138 120,-69 120,69 0,138 -120,69 -120,-69" fill="${p.bgStart}" fill-opacity="0.48" stroke="${p.glowA}" stroke-width="4" />
          <polygon points="0,-92 80,-46 80,46 0,92 -80,46 -80,-46" stroke="${p.stroke}" stroke-opacity="0.6" stroke-width="2.2" stroke-dasharray="10 8" />
          <polygon points="120,-69 240,-138 360,-69 360,69 240,138 120,69" fill="${p.glowB}" fill-opacity="0.08" stroke="${p.glowB}" stroke-opacity="0.55" stroke-width="2.5" />
          <circle cx="0" cy="-138" r="11" fill="${p.glowA}" />
          <circle cx="120" cy="-69" r="14" fill="${p.accent}" />
          <circle cx="120" cy="69" r="11" fill="${p.glowA}" />
          <circle cx="-120" cy="69" r="11" fill="${p.stroke}" />
          <circle cx="-120" cy="-69" r="11" fill="${p.glowA}" />
          <circle cx="240" cy="-138" r="10" fill="${p.stroke}" />
          <circle cx="0" cy="0" r="24" fill="${p.glowA}" fill-opacity="0.88" />
        </g>`;

    case "physics":
      return `
        <g transform="translate(${800 + shiftX}, ${450 + shiftY})" fill="none">
          <circle cx="0" cy="0" r="210" stroke="${p.glowA}" stroke-opacity="0.24" stroke-width="2" />
          <circle cx="0" cy="0" r="148" stroke="${p.stroke}" stroke-opacity="0.34" stroke-width="2.5" stroke-dasharray="12 10" />
          <polygon points="-20,-135 128,118 -168,118" fill="${p.bgStart}" fill-opacity="0.52" stroke="${p.glowA}" stroke-width="4" stroke-linejoin="round" />
          <path d="M -520 -40 L -88 -20" stroke="${p.stroke}" stroke-width="4.5" stroke-linecap="round" stroke-opacity="0.82" />
          <path d="M 65 -5 L 540 -95" stroke="${p.glowA}" stroke-width="3.5" stroke-linecap="round" stroke-opacity="0.82" />
          <path d="M 74 20 L 540 15" stroke="${p.accent}" stroke-width="3.5" stroke-linecap="round" stroke-opacity="0.78" />
          <path d="M 85 45 L 540 128" stroke="${p.glowB}" stroke-width="3.5" stroke-linecap="round" stroke-opacity="0.72" />
          <path d="M -460 185 Q -320 95 -180 185 T 100 185 T 380 185" stroke="${p.stroke}" stroke-opacity="0.28" stroke-width="2.5" />
          <circle cx="-88" cy="-20" r="9" fill="${p.glowA}" />
        </g>`;

    case "math":
      return `
        <g transform="translate(${800 + shiftX}, ${450 + shiftY})" fill="none">
          <rect x="-250" y="-170" width="500" height="340" rx="28" fill="${p.bgStart}" fill-opacity="0.45" stroke="${p.stroke}" stroke-opacity="0.32" stroke-width="2" />
          <line x1="-220" y1="70" x2="220" y2="70" stroke="${p.stroke}" stroke-opacity="0.4" stroke-width="2" />
          <line x1="-70" y1="-145" x2="-70" y2="145" stroke="${p.stroke}" stroke-opacity="0.4" stroke-width="2" />
          <path d="M -210 120 C -115 -140, 20 -140, 195 95" stroke="${p.glowA}" stroke-width="5" stroke-linecap="round" />
          <path d="M -185 40 Q -35 -125 210 -45" stroke="${p.accent}" stroke-width="3" stroke-dasharray="10 8" stroke-linecap="round" />
          <circle cx="-70" cy="-78" r="11" fill="${p.glowA}" />
          <circle cx="48" cy="-42" r="10" fill="${p.accent}" />
          <polygon points="110,-125 210,-55 170,65 55,65 15,-55" fill="${p.glowB}" fill-opacity="0.14" stroke="${p.glowA}" stroke-opacity="0.65" stroke-width="2.5" />
        </g>`;

    case "code":
      return `
        <g transform="translate(${800 + shiftX}, ${450 + shiftY})" fill="none">
          <rect x="-260" y="-165" width="520" height="330" rx="26" fill="${p.bgStart}" fill-opacity="0.72" stroke="${p.glowA}" stroke-opacity="0.45" stroke-width="2.5" />
          <circle cx="-222" cy="-130" r="7" fill="${p.accent}" />
          <circle cx="-198" cy="-130" r="7" fill="${p.glowA}" />
          <circle cx="-174" cy="-130" r="7" fill="${p.stroke}" stroke-opacity="0.6" />
          <line x1="-260" y1="-102" x2="260" y2="-102" stroke="${p.stroke}" stroke-opacity="0.2" stroke-width="2" />
          <rect x="-220" y="-68" width="165" height="16" rx="8" fill="${p.glowA}" fill-opacity="0.82" />
          <rect x="-35" y="-68" width="110" height="16" rx="8" fill="${p.stroke}" fill-opacity="0.35" />
          <rect x="-190" y="-30" width="245" height="16" rx="8" fill="${p.accent}" fill-opacity="0.72" />
          <rect x="-190" y="8" width="190" height="16" rx="8" fill="${p.stroke}" fill-opacity="0.42" />
          <rect x="-220" y="46" width="290" height="16" rx="8" fill="${p.glowB}" fill-opacity="0.65" />
          <rect x="-220" y="84" width="140" height="16" rx="8" fill="${p.stroke}" fill-opacity="0.3" />
          <path d="M 155 -20 L 205 22 L 155 64" stroke="${p.glowA}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="115" cy="112" r="24" fill="${p.glowA}" fill-opacity="0.18" stroke="${p.glowA}" stroke-width="2.5" />
        </g>`;

    case "biology":
      return `
        <g transform="translate(${800 + shiftX}, ${450 + shiftY}) rotate(${rot})" fill="none">
          <path d="M -290 -110 C -170 -195, -50 95, 70 -110 C 190 -240, 270 110, 340 -60" stroke="${p.glowA}" stroke-width="5" stroke-linecap="round" />
          <path d="M -290 60 C -170 185, -50 -145, 70 60 C 190 215, 270 -135, 340 45" stroke="${p.accent}" stroke-width="4.5" stroke-linecap="round" />
          <line x1="-215" y1="-98" x2="-215" y2="85" stroke="${p.stroke}" stroke-opacity="0.48" stroke-width="2.5" />
          <line x1="-115" y1="-48" x2="-115" y2="35" stroke="${p.stroke}" stroke-opacity="0.48" stroke-width="2.5" />
          <line x1="15" y1="-88" x2="15" y2="35" stroke="${p.stroke}" stroke-opacity="0.48" stroke-width="2.5" />
          <line x1="150" y1="-98" x2="150" y2="95" stroke="${p.stroke}" stroke-opacity="0.48" stroke-width="2.5" />
          <line x1="255" y1="-60" x2="255" y2="48" stroke="${p.stroke}" stroke-opacity="0.48" stroke-width="2.5" />
          <circle cx="-115" cy="-48" r="10" fill="${p.glowA}" />
          <circle cx="150" cy="95" r="10" fill="${p.accent}" />
          <circle cx="0" cy="0" r="220" stroke="${p.stroke}" stroke-opacity="0.18" stroke-width="2" stroke-dasharray="10 10" />
        </g>`;

    case "cohort":
    default:
      return `
        <g transform="translate(${800 + shiftX}, ${450 + shiftY})" fill="none">
          <circle cx="0" cy="0" r="235" stroke="${p.glowA}" stroke-opacity="0.2" stroke-width="2" />
          <circle cx="0" cy="0" r="165" stroke="${p.stroke}" stroke-opacity="0.3" stroke-width="2.5" stroke-dasharray="14 10" />
          <rect x="-220" y="-125" width="440" height="250" rx="28" fill="${p.bgStart}" fill-opacity="0.56" stroke="${p.glowA}" stroke-opacity="0.48" stroke-width="2.5" />
          <rect x="-175" y="-25" width="76" height="115" rx="16" fill="${p.glowB}" fill-opacity="0.32" stroke="${p.glowA}" stroke-width="2" />
          <rect x="-72" y="-65" width="76" height="155" rx="16" fill="${p.glowA}" fill-opacity="0.44" stroke="${p.glowA}" stroke-width="2.2" />
          <rect x="31" y="-92" width="76" height="182" rx="16" fill="${p.glowA}" fill-opacity="0.72" stroke="${p.stroke}" stroke-width="2.5" />
          <path d="M 134 86 L 134 -35 M 134 -35 L 178 -12 L 134 12 Z" stroke="${p.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="${p.accent}" fill-opacity="0.8" />
          <circle cx="-142" cy="-76" r="10" fill="${p.accent}" />
        </g>`;
  }
}

/**
 * Generates a self-contained, XSS-free 16:9 vector cover SVG string (`1600x900`).
 * Never includes baked text so aspect-ratio adaptations (`aspect-video`, `h-36`, `h-44`)
 * remain balanced and crisp across all viewports.
 */
export function renderCourseCoverSvg(params: {
  title: string;
  batchTag?: string | null;
  art?: CustomArtDirection;
}): string {
  const seed =
    hashSeed(`${params.title}:${params.batchTag || "cohort"}`) +
    (params.art?.seedOffset ?? 0);
  const basePalette = PALETTES[seed % PALETTES.length];
  const p: CoverArtPalette = {
    bgStart: cleanHex(params.art?.palette?.bgStart, basePalette.bgStart),
    bgMid: cleanHex(params.art?.palette?.bgMid, basePalette.bgMid),
    bgEnd: cleanHex(params.art?.palette?.bgEnd, basePalette.bgEnd),
    glowA: cleanHex(params.art?.palette?.glowA, basePalette.glowA),
    glowB: cleanHex(params.art?.palette?.glowB, basePalette.glowB),
    stroke: cleanHex(params.art?.palette?.stroke, basePalette.stroke),
    accent: cleanHex(params.art?.palette?.accent, basePalette.accent),
  };

  const theme = params.art?.theme || inferCoverTheme(`${params.title} ${params.batchTag || ""}`);
  const glowCx1 = 280 + (seed % 260);
  const glowCy1 = 200 + ((seed >> 3) % 180);
  const glowCx2 = 1220 + ((seed >> 5) % 180);
  const glowCy2 = 640 + ((seed >> 7) % 140);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.bgStart}" />
      <stop offset="52%" stop-color="${p.bgMid}" />
      <stop offset="100%" stop-color="${p.bgEnd}" />
    </linearGradient>
    <radialGradient id="orbA" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.glowA}" stop-opacity="0.34" />
      <stop offset="100%" stop-color="${p.glowA}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="orbB" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.22" />
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0" />
    </radialGradient>
    <pattern id="dotGrid" width="44" height="44" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.5" fill="${p.stroke}" fill-opacity="0.16" />
    </pattern>
  </defs>

  <rect width="1600" height="900" fill="url(#bgGrad)" />
  <rect width="1600" height="900" fill="url(#dotGrid)" />

  <circle cx="${glowCx1}" cy="${glowCy1}" r="420" fill="url(#orbA)" />
  <circle cx="${glowCx2}" cy="${glowCy2}" r="460" fill="url(#orbB)" />

  <path d="M 0 690 Q 410 560 820 695 T 1600 630 L 1600 900 L 0 900 Z" fill="${p.bgStart}" fill-opacity="0.34" />
  <path d="M 0 770 Q 520 680 980 785 T 1600 735 L 1600 900 L 0 900 Z" fill="${p.glowA}" fill-opacity="0.06" />

  ${renderMotifLayer(theme, p, seed)}
</svg>`;
}
