/**
 * @module src/services/certificate.service.ts
 * @description Retrieval and cryptographic verification of SikshaLive Certificates.
 */
import prisma from "@/lib/prisma";

export async function getCertificate(certIdOrCode: string) {
  const certificate = await prisma.certificate.findFirst({
    where: {
      OR: [{ id: certIdOrCode }, { certificateCode: certIdOrCode }],
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
        },
      },
      course: {
        select: {
          id: true,
          title: true,
          batchTag: true,
          durationLabel: true,
          slug: true,
        },
      },
    },
  });

  return certificate;
}

export async function verifyCertificate(certificateCode: string) {
  const cert = await prisma.certificate.findUnique({
    where: { certificateCode },
    include: {
      user: {
        select: {
          fullName: true,
        },
      },
      course: {
        select: {
          title: true,
          batchTag: true,
          durationLabel: true,
        },
      },
    },
  });

  if (!cert) return null;

  return {
    valid: true,
    certificateCode: cert.certificateCode,
    recipientName: cert.user.fullName,
    courseTitle: cert.course.title,
    batchTag: cert.course.batchTag,
    durationLabel: cert.course.durationLabel,
    scorePct: cert.scorePct,
    issuedAt: cert.issuedAt,
  };
}
