/**
 * @module src/app/brand/page.tsx
 * @description Public SikshaLive Brand Identity & YouTube Channel Asset Kit.
 * Ensures 100% visual consistency across the web platform, certificates, and YouTube courses.
 */
import Link from "next/link";
import SikshaLogo from "@/components/brand/SikshaLogo";
import { Download, Youtube, Palette, Type, ArrowLeft, ShieldCheck } from "lucide-react";

const BRAND_ASSETS = [
  {
    title: "YouTube Channel Profile Avatar (PFP)",
    spec: "800 × 800 px • Circular crop safe",
    usage: "Upload as YouTube Channel Avatar, Google Account photo, and social profile picture.",
    png: "/brand/youtube-avatar-800x800.png",
    svg: "/brand/youtube-avatar-800x800.svg",
    previewBg: "bg-[#F3F2E7]",
    aspect: "aspect-square max-w-[180px] mx-auto rounded-full overflow-hidden shadow-md",
  },
  {
    title: "YouTube Video Corner Watermark",
    spec: "150 × 150 px • Transparent corner badge",
    usage: "Upload in YouTube Studio → Customization → Branding → Video Watermark (Entire video).",
    png: "/brand/youtube-watermark-150x150.png",
    svg: "/brand/youtube-watermark-150x150.svg",
    previewBg: "bg-[#E7EFEA]",
    aspect: "w-24 h-24 mx-auto",
  },
  {
    title: "Platform Square App Icon",
    spec: "512 × 512 px • Favicon & PWA Crest",
    usage: "Master icon matching the platform navigation bar, certificates, and PWA homescreen.",
    png: "/brand/sikshalive-mark-512x512.png",
    svg: "/brand/sikshalive-mark.svg",
    previewBg: "bg-[#F3F2E7]",
    aspect: "w-28 h-28 mx-auto",
  },
  {
    title: "YouTube Channel Art Banner",
    spec: "2560 × 1440 px • 1546 × 423 safe center",
    usage: "Upload as YouTube Channel Banner Image; typography fits inside all Mobile/Desktop/TV crops.",
    png: "/brand/youtube-banner-2560x1440.png",
    svg: "/brand/youtube-banner-2560x1440.svg",
    previewBg: "bg-[#084036]",
    aspect: "w-full aspect-video rounded-xl overflow-hidden",
  },
  {
    title: "Free Course YouTube Thumbnail Template",
    spec: "1280 × 720 px (16:9 HD)",
    usage: "Reusable episode cover frame matching SikshaLive's Warm Sand, Forest Teal & Mint palette.",
    png: "/brand/youtube-thumbnail-template-1280x720.png",
    svg: "/brand/youtube-thumbnail-template-1280x720.svg",
    previewBg: "bg-[#F3F2E7]",
    aspect: "w-full aspect-video rounded-xl overflow-hidden border border-[#E6E8E0]",
  },
  {
    title: "Social & Link Preview Card (OpenGraph)",
    spec: "1200 × 630 px • Auto-linked in HTML metadata",
    usage: "Displayed automatically when sharing siksha-live.vercel.app links in YouTube descriptions or social posts.",
    png: "/brand/sikshalive-og-1200x630.png",
    svg: "/brand/sikshalive-og-1200x630.svg",
    previewBg: "bg-[#F3F2E7]",
    aspect: "w-full aspect-[1200/630] rounded-xl overflow-hidden border border-[#E6E8E0]",
  },
];

const COLOR_TOKENS = [
  { name: "Deep Forest", hex: "#084036", role: "Primary Brand / Ink / Headings", lightText: true },
  { name: "Fresh Mint", hex: "#8EF3B8", role: "Highlight Waves / Primary Accent", lightText: false },
  { name: "Warm Sand", hex: "#F3F2E7", role: "Hero & Banner Canvas", lightText: false },
  { name: "Warm Ivory", hex: "#FAFBF8", role: "Page Canvas Surface", lightText: false },
];

export default function BrandKitPage() {
  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#084036] flex flex-col">
      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <SikshaLogo variant="light" size="md" subtitle="Brand & YouTube Kit" />
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5B56] hover:text-[#084036] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <Link href="/courses" className="btn-forest px-4 py-2 text-xs">
              Explore Courses
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Hero Intro */}
        <div className="rounded-3xl bg-[#F3F2E7] border border-[#E6E8E0] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E6E8E0] text-xs font-medium text-[#084036]">
              <Youtube className="w-3.5 h-3.5 text-[#147A65]" />
              <span>Unified Platform &amp; YouTube Identity System</span>
            </div>
            <h1 className="font-headline font-medium text-3xl sm:text-4xl lg:text-5xl tracking-[-0.025em] leading-[1.1] text-[#084036]">
              SikshaLive Brand &amp; YouTube Asset Kit
            </h1>
            <p className="text-sm sm:text-base text-[#4B5B56] max-w-2xl leading-relaxed">
              Every asset below shares our exact geometric Academic Crest + Live Broadcast Spark mark, Forest Teal &amp; Fresh Mint palette, and Plus Jakarta Sans typography so free YouTube courses and live cohorts stay 100% visually unified.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-3">
            <div className="rounded-2xl bg-white border border-[#E6E8E0] p-5 flex items-center justify-between gap-4">
              <SikshaLogo variant="light" size="lg" subtitle="Light Surface Lockup" />
              <a
                href="/brand/sikshalive-wordmark-light.svg"
                download
                className="btn-outline-forest px-3.5 py-1.5 text-[11px] gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>SVG</span>
              </a>
            </div>
            <div className="rounded-2xl bg-[#084036] p-5 flex items-center justify-between gap-4">
              <SikshaLogo variant="dark" size="lg" subtitle="Dark Surface Lockup" />
              <a
                href="/brand/sikshalive-wordmark-dark.svg"
                download
                className="btn-mint px-3.5 py-1.5 text-[11px] gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>SVG</span>
              </a>
            </div>
          </div>
        </div>

        {/* Downloadable YouTube & Platform Asset Cards */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-headline font-medium text-2xl sm:text-3xl text-[#084036]">
                Ready-to-Upload YouTube &amp; Web Assets
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5B56] mt-1">
                Sized cleanly to YouTube Studio&apos;s exact pixel specifications with lossless PNG + editable SVG masters.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#147A65]">
              <ShieldCheck className="w-4 h-4" />
              <span>Exact hex tokens across web &amp; video</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BRAND_ASSETS.map((asset, idx) => (
              <div
                key={asset.title}
                className={`bg-white rounded-3xl border border-[#E6E8E0] shadow-[0_10px_28px_-14px_rgba(8,64,54,0.08)] overflow-hidden flex flex-col justify-between ${
                  idx >= 3 ? "md:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className={`${asset.previewBg} p-6 border-b border-[#E6E8E0] flex items-center justify-center min-h-[210px]`}>
                  <img
                    src={asset.svg}
                    alt={asset.title}
                    className={`${asset.aspect} object-contain`}
                  />
                </div>
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-[#147A65] uppercase tracking-wider">
                      {asset.spec}
                    </span>
                    <h3 className="font-headline font-semibold text-base text-[#084036]">
                      {asset.title}
                    </h3>
                    <p className="text-xs text-[#4B5B56] leading-relaxed">{asset.usage}</p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2">
                    <a
                      href={asset.png}
                      download
                      className="btn-forest flex-1 py-2.5 text-xs gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PNG</span>
                    </a>
                    <a
                      href={asset.svg}
                      download
                      className="btn-outline-forest px-4 py-2.5 text-xs gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>SVG</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Color & Typography System Reference */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E6E8E0] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#147A65]">
              <Palette className="w-4 h-4" />
              <span>Color Palette Standards</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {COLOR_TOKENS.map((token) => (
                <div key={token.hex} className="rounded-2xl border border-[#E6E8E0] overflow-hidden">
                  <div
                    className="h-20 flex items-end p-3"
                    style={{ backgroundColor: token.hex }}
                  >
                    <span
                      className={`font-mono text-xs font-semibold ${
                        token.lightText ? "text-white" : "text-[#084036]"
                      }`}
                    >
                      {token.hex}
                    </span>
                  </div>
                  <div className="p-3 bg-[#FAFBF8] space-y-0.5">
                    <span className="font-headline font-semibold text-xs text-[#084036] block">
                      {token.name}
                    </span>
                    <span className="text-[11px] text-[#4B5B56] leading-snug block">
                      {token.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#084036] text-white rounded-3xl p-6 sm:p-8 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8EF3B8]">
                <Type className="w-4 h-4" />
                <span>Typography Rules</span>
              </div>
              <h3 className="font-headline font-medium text-2xl">
                Plus Jakarta Sans + Inter
              </h3>
              <p className="text-xs text-[#C9E5DC] leading-relaxed">
                Use <strong>Plus Jakarta Sans</strong> (Medium/SemiBold, tight tracking -0.025em) for YouTube thumbnails, lower thirds, and hero headings. Pair with <strong>Inter</strong> for readable UI labels and episode notes.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-xs text-[#C9E5DC] border border-white/10">
              Thumbnail Rule: Always keep episode titles to 3–5 words on Warm Sand (#F3F2E7) or Deep Forest (#084036) with crisp Fresh Mint (#8EF3B8) accents.
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
