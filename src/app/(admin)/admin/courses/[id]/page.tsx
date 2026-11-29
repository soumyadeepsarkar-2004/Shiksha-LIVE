/**
 * @module src/app/(admin)/admin/courses/[id]/page.tsx
 * @description Lightweight Server Component shell for Unified Course Studio.
 */
import { notFound, redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getAdminCourseDetails } from "@/services/admin.service";
import StudioWorkspace from "@/components/admin/studio/StudioWorkspace";

export default async function AdminCourseStudioPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getCurrentSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/login?redirect=/admin");
  }

  const course = await getAdminCourseDetails(params.id);

  if (!course) {
    notFound();
  }

  return <StudioWorkspace course={course} />;
}
