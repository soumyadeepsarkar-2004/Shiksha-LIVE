/**
 * @module src/app/id-card/page.tsx
 * @description Interactive SikshaLive Learner ID Card & Community Badge Generator Studio.
 */
import type { Metadata } from "next";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import SikshaLogo from "@/components/brand/SikshaLogo";
import IdCardGenerator from "@/components/id-card/IdCardGenerator";
import type { EnrolledCohortPassOption } from "@/lib/id-card-meta";
import { ArrowLeft, Award, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Member ID Card & Cohort Badge Studio | SikshaLive",
  description:
    "Customize and download your official SikshaLive digital learner ID card in PNG, JPG, WebP, or SVG and share across LinkedIn, X, DEV.to, Hashnode, GitHub, and Notion.",
  openGraph: {
    title: "SikshaLive Official Digital Member Pass Studio",
    description:
      "Design your cohort ID pass, export crisp cards, and share across social and developer platforms.",
    images: [
      {
        url: "/api/og?type=idcard",
        width: 1200,
        height: 630,
        alt: "SikshaLive Digital Member Pass Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SikshaLive Official Digital Member Pass Studio",
    description:
      "Design your cohort ID pass and share across LinkedIn, X, DEV.to, Hashnode, GitHub, and Notion.",
    images: ["/api/og?type=idcard"],
  },
};

export default async function IdCardStudioPage() {
  const session = await getCurrentSession();
  const userProfile = session
    ? await prisma.user.findUnique({
        where: { id: session.sub },
        select: {
          id: true,
          fullName: true,
          role: true,
          headline: true,
          enrollments: {
            orderBy: { enrolledAt: "desc" },
            select: {
              courseId: true,
              progressPct: true,
              completedAt: true,
              course: {
                select: {
                  title: true,
                  batchTag: true,
                  slug: true,
                  deliveryMode: true,
                },
              },
            },
          },
          certificates: {
            select: {
              courseId: true,
              certificateCode: true,
              scorePct: true,
            },
          },
        },
      })
    : null;

  const isRegistered = Boolean(userProfile);
  const certMap = new Map(
    (userProfile?.certificates || []).map((c) => [c.courseId, c])
  );
  const enrolledCohorts: EnrolledCohortPassOption[] = (userProfile?.enrollments || []).map(
    (e) => {
      const cert = certMap.get(e.courseId);
      return {
        courseId: e.courseId,
        courseTitle: e.course.title,
        batchTag: e.course.batchTag,
        slug: e.course.slug,
        deliveryMode: e.course.deliveryMode,
        progressPct: e.progressPct,
        completedAt: e.completedAt ? e.completedAt.toISOString() : null,
        certificateCode: cert?.certificateCode ?? null,
        scorePct: cert?.scorePct ?? null,
      };
    }
  );

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#084036] flex flex-col">
      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <SikshaLogo variant="light" size="md" subtitle="Scholar Pass Studio" />
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href={session ? "/profile" : "/"}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5B56] hover:text-[#084036] transition whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{session ? "Back to Profile" : "Back to Home"}</span>
              <span className="sm:hidden">{session ? "Profile" : "Home"}</span>
            </Link>
            <Link href="/courses" className="btn-forest px-3.5 sm:px-4 py-2 text-xs whitespace-nowrap">
              Explore Courses
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <IdCardGenerator
          initialName={userProfile?.fullName || session?.fullName || "Siksha Scholar"}
          initialRole={
            userProfile?.headline ||
            (session?.role === "ADMIN" ? "Faculty Mentor" : "Cohort Scholar")
          }
          scholarId={userProfile?.id || session?.sub}
          userRole={userProfile?.role || session?.role}
          enrollmentCount={enrolledCohorts.length}
          certificateCount={userProfile?.certificates.length ?? 0}
          enrolledCohorts={enrolledCohorts}
          isRegistered={isRegistered}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#F4F3E8] rounded-2xl border border-[#E6E8E0] p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#8EF3B8] text-[#084036] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-headline font-semibold text-sm text-[#084036]">
                Share Anywhere in High Resolution
              </h3>
              <p className="text-xs text-[#4B5B56] leading-relaxed">
                Export crisp portrait ID passes or wide community badges cleanly as PNG, JPG, WebP, or scalable SVG—ready for LinkedIn, X, GitHub, and Notion.
              </p>
            </div>
          </div>

          <div className="bg-[#F4F3E8] rounded-2xl border border-[#E6E8E0] p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#084036] text-[#8EF3B8] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-headline font-semibold text-sm text-[#084036]">
                Connected to Your Scholar Profile
              </h3>
              <p className="text-xs text-[#4B5B56] leading-relaxed">
                {session ? (
                  <>
                    Your pass is pre-filled from your account.{" "}
                    <Link href={`/scholar/${session.sub}`} className="font-semibold text-[#084036] underline">
                      Open Public Scholar Profile
                    </Link>
                  </>
                ) : (
                  <>
                    Create a free SikshaLive account to earn verified completion certificates and unlock your public{" "}
                    <Link href="/register" className="font-semibold text-[#084036] underline">
                      Scholar Profile
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
