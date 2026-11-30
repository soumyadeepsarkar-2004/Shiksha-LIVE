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
      <body className="min-h-screen flex flex-col font-sans bg-[#050B1E] text-white selection:bg-[#0056D2] selection:text-white antialiased">
        {children}
      </body>
    </html>
  );
}
