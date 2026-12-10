/**
 * @module src/app/(student)/learn/[courseId]/test/page.tsx
 * @description Timed Final Assessment Arena page.
 */
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import AssessmentArena from "@/components/quiz/AssessmentArena";
import { Lock, ArrowLeft } from "lucide-react";

export default async function TestPage({
  params,
}: {
  params: { courseId: string };
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect(`/login?redirect=/learn/${params.courseId}/test`);
  }

  const course = await prisma.course.findUnique({
    where: { id: params.courseId },
    select: {
      id: true,
      slug: true,
      title: true,
      isPublished: true,
      passingScorePct: true,
      requiredCompletionPct: true,
      quiz: {
        select: { title: true, timeLimitMinutes: true, isEnabled: true },
      },
    },
  });

  if (!course || (!course.isPublished && session.role !== "ADMIN")) {
    notFound();
  }

  const isAdmin = session.role === "ADMIN";
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.sub, courseId: course.id } },
    select: { progressPct: true },
  });

  if (!enrollment && !isAdmin) {
    redirect(`/courses/${course.slug || course.id}`);
  }

  const progressPct = enrollment?.progressPct ?? 0;
  const quizDisabled = !course.quiz || !course.quiz.isEnabled;
  const progressLocked = !isAdmin && progressPct < course.requiredCompletionPct;

  if (quizDisabled || progressLocked) {
    return (
      <div className="min-h-[70vh] bg-[#FAFBF8] flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-white border border-[#E6E8E0] rounded-3xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#F3F2E7] border border-[#E6E8E0] text-[#084036] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-headline font-semibold text-[#084036]">
            {quizDisabled
              ? "Assessment Not Yet Enabled"
              : "Complete More Lessons to Unlock Assessment"}
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5B56] leading-relaxed">
            {quizDisabled
              ? `The final examination for ${course.title} is currently closed by faculty.`
              : `Your current progress in ${course.title} is ${progressPct}%. Reach ${course.requiredCompletionPct}% syllabus completion to unlock the proctored final test.`}
          </p>
          <div className="pt-2">
            <Link href={`/learn/${course.id}`} className="btn-forest px-5 py-2.5 text-xs gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Course Player</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AssessmentArena
      courseId={course.id}
      courseTitle={course.title}
      initialPassingScorePct={course.passingScorePct}
      initialTimeLimitMinutes={course.quiz?.timeLimitMinutes}
    />
  );
}
