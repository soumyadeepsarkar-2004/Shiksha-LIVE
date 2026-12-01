/**
 * @module src/app/layout.tsx
 * @description Root HTML layout and global typography styles with Stitch design tokens.
 */
import "./globals.css";
import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, Cinzel } from "next/font/google";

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
  title: "SikshaLive — Premier Live Academic & Cohort Learning Infrastructure",
  description:
    "SikshaLive is the premier real-time academic infrastructure uniting structured cohort curricula with real-time masterclasses, diagnostic practice problems, and cryptographically verified digital credentials.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakartaSans.variable} ${cinzel.variable}`}>
      <body className="min-h-screen flex flex-col font-sans bg-[#040816] text-white selection:bg-[#0056D2] selection:text-white antialiased relative">
        {/* Global Hardware-Accelerated Ambient Aurora Backdrop for Glassmorphism Refraction */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 no-print" aria-hidden="true">
          <div className="absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full bg-[#0056D2]/25 blur-[130px] animate-pulse-glow" />
          <div className="absolute top-1/3 -right-40 w-[520px] h-[520px] rounded-full bg-sky-500/18 blur-[140px] animate-float-slow" />
          <div className="absolute -bottom-48 left-1/3 w-[600px] h-[600px] rounded-full bg-indigo-600/20 blur-[150px]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.06),transparent_60%)]" />
        </div>
        {children}
      </body>
    </html>
  );
}
