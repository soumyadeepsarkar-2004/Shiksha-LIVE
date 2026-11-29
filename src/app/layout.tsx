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
  title: "SikshaLive — Structured Progression & Live Batches",
  description:
    "An enterprise EdTech platform blending Coursera-style structured syllabus progression with Physics Wallah high-energy live Microsoft Teams classrooms.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakartaSans.variable} ${cinzel.variable}`}>
      <body className="min-h-screen flex flex-col font-sans bg-[#F5F7FA] text-[#1F1F1F] selection:bg-[#0056D2] selection:text-white antialiased">
        {children}
      </body>
    </html>
  );
}
