/**
 * @module src/lib/course-cover-ai.ts
 * @description Server-side AI course cover generator. Uses Gemini native image generation
 * when quota is enabled, or falls back to Gemini Flash-Lite visual art direction + 16:9
 * vector artwork synthesis, persisting the resulting asset cleanly in media storage.
 */
import crypto from "crypto";
import { persistMediaObject } from "@/lib/media-storage";
import { isServerlessRuntime, isVercelBlobConfigured } from "@/lib/s3";
import {
  inferCoverTheme,
  renderCourseCoverSvg,
  type CoverArtPalette,
  type CoverThemeKey,
} from "@/lib/course-cover-artwork";

const IMAGE_MODELS = ["gemini-2.5-flash-image", "gemini-nano-banana-2.1"];
const ART_DIRECTOR_MODEL = "gemini-3.5-flash-lite";
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export interface GeneratedCourseCoverResult {
  fileUrl: string;
  method: "gemini-image" | "gemini-art-director" | "topic-synthesizer";
  theme: CoverThemeKey;
}

function slugFragment(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 28);
  return cleaned || "cohort";
}

function buildDynamicCoverEndpointUrl(params: {
  title: string;
  batchTag?: string | null;
  theme: CoverThemeKey;
  palette?: Partial<CoverArtPalette>;
  variationSeed?: number;
}): string {
  const sp = new URLSearchParams({
    title: params.title.slice(0, 120),
    batch: (params.batchTag || "SIKSHA").slice(0, 50),
    theme: params.theme,
  });
  if (params.variationSeed) sp.set("v", String(params.variationSeed));
  if (params.palette?.bgStart && HEX_COLOR_RE.test(params.palette.bgStart)) {
    sp.set("c1", params.palette.bgStart);
  }
  if (params.palette?.bgMid && HEX_COLOR_RE.test(params.palette.bgMid)) {
    sp.set("c2", params.palette.bgMid);
  }
  if (params.palette?.bgEnd && HEX_COLOR_RE.test(params.palette.bgEnd)) {
    sp.set("c3", params.palette.bgEnd);
  }
  if (params.palette?.glowA && HEX_COLOR_RE.test(params.palette.glowA)) {
    sp.set("ga", params.palette.glowA);
  }
  if (params.palette?.accent && HEX_COLOR_RE.test(params.palette.accent)) {
    sp.set("ac", params.palette.accent);
  }
  return `/api/course-cover?${sp.toString()}`;
}

async function tryGeminiNativeImage(params: {
  apiKey: string;
  title: string;
  batchTag?: string | null;
  description?: string | null;
}): Promise<{ bytes: Buffer; mimeType: string; ext: string } | null> {
  const prompt = [
    `Create a clean, modern, borderless 16:9 editorial EdTech cover illustration for an online course titled "${params.title}" (${params.batchTag || "Cohort"}).`,
    params.description ? `Course context: ${params.description.slice(0, 220)}.` : "",
    "Visual style: sophisticated deep forest teal (#084036), vibrant emerald mint (#8EF3B8), and subtle gold accents, centered abstract/scientific focal composition that adapts smoothly inside wide and compact containers.",
    "STRICT RULE: ZERO text, zero letters, zero words, zero numbers, zero logos anywhere in the image.",
  ]
    .filter(Boolean)
    .join(" ");

  for (const model of IMAGE_MODELS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": params.apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseModalities: ["IMAGE"],
              imageConfig: { aspectRatio: "16:9" },
            },
          }),
          signal: controller.signal,
        }
      );
      clearTimeout(timeout);

      if (!res.ok) continue;

      const data = await res.json();
      const part = data?.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData?.data);
      if (!part?.inlineData?.data) continue;

      const mime = String(part.inlineData.mimeType || "image/png").toLowerCase();
      const ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg" : mime.includes("webp") ? "webp" : "png";
      const bytes = Buffer.from(part.inlineData.data, "base64");
      if (bytes.length > 256) {
        return { bytes, mimeType: mime, ext };
      }
    } catch {
      // Fallback gracefully to next model or Gemini art-director vector synthesis
    }
  }
  return null;
}

async function tryGeminiArtDirection(params: {
  apiKey: string;
  title: string;
  batchTag?: string | null;
  description?: string | null;
}): Promise<{ theme: CoverThemeKey; palette: Partial<CoverArtPalette> } | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${ART_DIRECTOR_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": params.apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Select the visual art theme and harmonious dark-editorial EdTech palette for course "${params.title}" (batch: "${params.batchTag || ""}", summary: "${(params.description || "").slice(0, 180)}"). Return ONLY raw JSON with keys: {"theme":"chemistry|physics|math|code|biology|cohort","bgStart":"#hex","bgMid":"#hex","bgEnd":"#hex","glowA":"#hex","accent":"#hex"}. Keep backgrounds deep moody forest/teal/navy tones (#06xxxx to #1Axxxx) and glowA/accent luminous mint/emerald/gold.`,
                },
              ],
            },
          ],
          generationConfig: {
            maxOutputTokens: 180,
            temperature: 0.4,
            responseMimeType: "application/json",
          },
        }),
        signal: controller.signal,
      }
    );
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);
    const allowedThemes = new Set<CoverThemeKey>([
      "chemistry",
      "physics",
      "math",
      "code",
      "biology",
      "cohort",
    ]);
    const theme = allowedThemes.has(parsed?.theme)
      ? (parsed.theme as CoverThemeKey)
      : inferCoverTheme(`${params.title} ${params.description || ""}`);

    const palette: Partial<CoverArtPalette> = {
      bgStart: HEX_COLOR_RE.test(parsed?.bgStart) ? parsed.bgStart : undefined,
      bgMid: HEX_COLOR_RE.test(parsed?.bgMid) ? parsed.bgMid : undefined,
      bgEnd: HEX_COLOR_RE.test(parsed?.bgEnd) ? parsed.bgEnd : undefined,
      glowA: HEX_COLOR_RE.test(parsed?.glowA) ? parsed.glowA : undefined,
      accent: HEX_COLOR_RE.test(parsed?.accent) ? parsed.accent : undefined,
    };

    return { theme, palette };
  } catch {
    return null;
  }
}

/**
 * Generates and persists a custom topic-aware cover asset for a course.
 * Never fails hard on missing billing quota: gracefully falls through from
 * Gemini native image generation -> Gemini Art Director vector cover -> crisp topic synthesizer.
 */
export async function generateCourseCoverAsset(params: {
  title: string;
  batchTag?: string | null;
  description?: string | null;
  variationSeed?: number;
}): Promise<GeneratedCourseCoverResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const inferredTheme = inferCoverTheme(
    `${params.title} ${params.batchTag || ""} ${params.description || ""}`
  );
  const canPersistFiles = isVercelBlobConfigured() || !isServerlessRuntime();
  const suffix = `${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const slug = slugFragment(params.title);

  if (apiKey && canPersistFiles) {
    const raster = await tryGeminiNativeImage({
      apiKey,
      title: params.title,
      batchTag: params.batchTag,
      description: params.description,
    });
    if (raster) {
      const stored = await persistMediaObject({
        key: `thumbnails/ai-${slug}-${suffix}.${raster.ext}`,
        bytes: raster.bytes,
        mimeType: raster.mimeType,
      });
      return {
        fileUrl: stored.fileUrl,
        method: "gemini-image",
        theme: inferredTheme,
      };
    }
  }

  let method: GeneratedCourseCoverResult["method"] = "topic-synthesizer";
  let theme: CoverThemeKey = inferredTheme;
  let palette: Partial<CoverArtPalette> | undefined;

  if (apiKey) {
    const directed = await tryGeminiArtDirection({
      apiKey,
      title: params.title,
      batchTag: params.batchTag,
      description: params.description,
    });
    if (directed) {
      method = "gemini-art-director";
      theme = directed.theme;
      palette = directed.palette;
    }
  }

  const variationSeed =
    typeof params.variationSeed === "number" && params.variationSeed > 0
      ? params.variationSeed
      : Math.floor(Math.random() * 900) + 1;

  if (canPersistFiles) {
    const svg = renderCourseCoverSvg({
      title: params.title,
      batchTag: params.batchTag,
      art: { theme, palette, seedOffset: variationSeed },
    });
    const stored = await persistMediaObject({
      key: `thumbnails/ai-${slug}-${suffix}.svg`,
      bytes: Buffer.from(svg, "utf8"),
      mimeType: "image/svg+xml",
    });
    return {
      fileUrl: stored.fileUrl,
      method,
      theme,
    };
  }

  return {
    fileUrl: buildDynamicCoverEndpointUrl({
      title: params.title,
      batchTag: params.batchTag,
      theme,
      palette,
      variationSeed,
    }),
    method,
    theme,
  };
}
