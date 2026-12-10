/**
 * @module src/app/(student)/learn/[courseId]/page.tsx
 * @description Structured Course Player container with role verification and Stripe return verification.
 */
import { notFound, redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getStudentCoursePlayer } from "@/services/course.service";
import { verifyAndFulfillStripeSession } from "@/lib/payments";
import CoursePlayerWorkspace from "@/components/player/CoursePlayerWorkspace";

export default async function LearnCoursePage({
  params,
  searchParams,
}: {
  params: { courseId: string };
  searchParams?: { checkout?: string; session_id?: string };
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect(`/login?redirect=/learn/${params.courseId}`);
  }

  if (searchParams?.checkout === "success" && searchParams?.session_id) {
    await verifyAndFulfillStripeSession(searchParams.session_id, session.sub, params.courseId);
  }

  try {
    const playerData = await getStudentCoursePlayer(params.courseId, session.sub, {
      isAdmin: session.role === "ADMIN",
    });

    return (
      <CoursePlayerWorkspace
        course={playerData.course as any}
        initialProgressPct={playerData.enrollment.progressPct}
        initialCompletedLessonIds={playerData.completedLessonIds}
        initialWatchedPctByLesson={playerData.watchedPctByLesson}
        initialLessonId={playerData.enrollment.lastLessonId}
        currentUserFullName={session.fullName}
      />
    );
  } catch (error: any) {
    if (error.message === "NOT_ENROLLED") {
      const suffix = searchParams?.session_id ? "?checkout=pending" : "";
      redirect(`/courses/${params.courseId}${suffix}`);
    }
    notFound();
  }
}
