/**
 * @module src/lib/og-url.ts
 * @description Shared URL builder for SikshaLive's edge-rendered /api/og ImageResponse generator.
 */

export interface OgImageParams {
  kicker?: string;
  headline: string;
  subtitle?: string;
  pills?: string[];
  footerLeft?: string;
  footerRight?: string;
}

export function buildOgImagePath(input: OgImageParams): string {
  const params = new URLSearchParams();
  if (input.kicker) params.set("kicker", input.kicker.slice(0, 60));
  params.set("headline", input.headline.slice(0, 90));
  if (input.subtitle) params.set("subtitle", input.subtitle.slice(0, 150));
  if (input.pills?.length) {
    params.set(
      "pills",
      input.pills
        .filter(Boolean)
        .slice(0, 4)
        .map((p) => p.slice(0, 36))
        .join("|")
    );
  }
  if (input.footerLeft) params.set("fl", input.footerLeft.slice(0, 60));
  if (input.footerRight) params.set("fr", input.footerRight.slice(0, 64));
  return `/api/og?${params.toString()}`;
}
