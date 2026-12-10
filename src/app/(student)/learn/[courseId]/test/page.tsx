/**
 * @module src/app/(student)/learn/[courseId]/test/page.tsx
 * @description Timed Final Assessment Arena page.
 */
import { notFound, redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import AssessmentArena from "@/components/quiz/AssessmentArena";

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
      title: true,
      isPublished: true,
      passingScorePct: true,
      quiz: {
        select: { title: true, timeLimitMinutes: true },
      },
    },
  });

  if (!course || (!course.isPublished && session.role !== "ADMIN")) {
    notFound();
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
