/**
 * @module src/app/layout.tsx
 * @description Root HTML layout and global typography styles with Stitch design tokens.
 */
import "./globals.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Plus_Jakarta_Sans, Cinzel } from "next/font/google";
import CookieConsentBanner from "@/components/onboarding/CookieConsentBanner";
import FirstTimeTourModal from "@/components/onboarding/FirstTimeTourModal";
import PwaInstallPrompt from "@/components/onboarding/PwaInstallPrompt";
import InitialBrandLoader from "@/components/loaders/InitialBrandLoader";
import RouteProgressBar from "@/components/loaders/RouteProgressBar";
import PlatformAssistantWidget from "@/components/assistant/PlatformAssistantWidget";
import PostHogProvider, { PostHogPageView } from "@/components/analytics/PostHogProvider";
import BuildSkewGuard from "@/components/analytics/BuildSkewGuard";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sikshalive.online"),
  title: "SikshaLive — Premier Live Academic & Cohort Learning Infrastructure",
  description:
    "SikshaLive is the premier real-time academic infrastructure uniting structured cohort curricula with real-time masterclasses, diagnostic practice problems, and cryptographically verified digital credentials.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/brand/sikshalive-mark-512x512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/icon.svg",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "SikshaLive — Master Real Skills Through Live Interactive Cohorts",
    description:
      "Structured online courses, synchronous masterclasses, Daily Practice Problems, and verifiable credentials.",
    url: "https://sikshalive.online",
    siteName: "SikshaLive",
    images: [
      {
        url: "/brand/sikshalive-og-1200x630.png",
        width: 1200,
        height: 630,
        alt: "SikshaLive Live Cohort Learning & Verified Credentials",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SikshaLive — Live Interactive Cohorts & Verified Credentials",
    description:
      "Structured courses, faculty masterclasses, and SHA-verifiable certificates.",
    images: ["/brand/sikshalive-og-1200x630.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakartaSans.variable} ${cinzel.variable}`}>
      <body className="min-h-screen flex flex-col font-sans bg-[#FAFBF8] text-[#084036] selection:bg-[#8EF3B8] selection:text-[#084036] antialiased relative">
        {/* Global Soft Mint & Warm Cream Ambient Backdrop */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 no-print" aria-hidden="true">
          <div className="absolute -top-40 -left-24 w-[540px] h-[540px] rounded-full bg-[#8EF3B8]/20 blur-[130px]" />
          <div className="absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full bg-[#F3F2E7] blur-[110px]" />
        </div>
        <InitialBrandLoader />
        <PostHogProvider>
          <Suspense fallback={null}>
            <RouteProgressBar />
            <PostHogPageView />
          </Suspense>
          {children}
          <BuildSkewGuard />
          <PlatformAssistantWidget />
          <FirstTimeTourModal />
          <PwaInstallPrompt />
          <CookieConsentBanner />
        </PostHogProvider>
      </body>
    </html>
  );
}
