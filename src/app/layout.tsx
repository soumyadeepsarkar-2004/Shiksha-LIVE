/**
 * @module src/app/layout.tsx
 * @description Root HTML layout and global typography styles.
 */
import "./globals.css";
import type { Metadata } from "next";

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
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-amber-100 selection:text-amber-900">
        {children}
      </body>
    </html>
  );
}
