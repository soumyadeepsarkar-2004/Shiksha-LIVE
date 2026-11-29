/**
 * @module src/app/(student)/learn/[courseId]/page.tsx
 * @description Structured Course Player container with role verification.
 */
import { notFound, redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getStudentCoursePlayer } from "@/services/course.service";
import CoursePlayerWorkspace from "@/components/player/CoursePlayerWorkspace";

export default async function LearnCoursePage({
  params,
}: {
  params: { courseId: string };
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect(`/login?redirect=/learn/${params.courseId}`);
  }

  try {
    const playerData = await getStudentCoursePlayer(params.courseId, session.sub);

    return (
      <CoursePlayerWorkspace
        course={playerData.course as any}
        initialProgressPct={playerData.enrollment.progressPct}
        initialCompletedLessonIds={playerData.completedLessonIds}
        initialLessonId={playerData.enrollment.lastLessonId}
        currentUserFullName={session.fullName}
      />
    );
  } catch (error: any) {
    if (error.message === "NOT_ENROLLED") {
      redirect(`/courses`);
    }
    notFound();
  }
}
