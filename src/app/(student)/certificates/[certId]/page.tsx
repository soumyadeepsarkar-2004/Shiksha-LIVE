/**
 * @module src/app/(student)/certificates/[certId]/page.tsx
 * @description Certificate viewer and print preview page.
 */
import { notFound, redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { getCertificate } from "@/services/certificate.service";
import CertificatePrintView from "@/components/certificate/CertificatePrintView";

export default async function CertificatePage({
  params,
}: {
  params: { certId: string };
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect(`/login?redirect=/certificates/${params.certId}`);
  }

  const certificate = await getCertificate(params.certId);

  if (!certificate || (certificate.userId !== session.sub && session.role !== "ADMIN")) {
    notFound();
  }

  return (
    <CertificatePrintView
      certificate={{
        id: certificate.id,
        certificateCode: certificate.certificateCode,
        scorePct: certificate.scorePct,
        issuedAt: certificate.issuedAt.toISOString(),
        user: certificate.user,
        course: certificate.course,
      }}
    />
  );
}
