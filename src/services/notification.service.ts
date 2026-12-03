/**
 * @module src/services/notification.service.ts
 * @description Persistent database-backed notification service for student alerts,
 * cohort broadcasts, assessment unlocks, and live masterclass timetable schedules.
 */
import prisma from "@/lib/prisma";
import { isEmailConfigured, sendTransactionalEmail } from "@/lib/email";

export async function getUserNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
}

export async function markNotificationRead(
  userId: string,
  notificationId?: string,
  all: boolean = false
) {
  if (all) {
    return prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }

  if (notificationId) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { read: true },
    });
  }
}

export async function deleteNotification(
  userId: string,
  notificationId?: string,
  all: boolean = false
) {
  if (all) {
    return prisma.notification.deleteMany({
      where: { userId },
    });
  }

  if (notificationId) {
    return prisma.notification.deleteMany({
      where: { id: notificationId, userId },
    });
  }
}

export async function emailUserById(
  userId: string,
  data: { title: string; message: string; linkUrl?: string | null }
) {
  if (!isEmailConfigured()) return;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, fullName: true },
  });
  if (!user || user.email.endsWith("@sikshalive.in")) return;

  await sendTransactionalEmail({
    to: user.email,
    recipientName: user.fullName,
    subject: `[SikshaLive] ${data.title}`,
    title: data.title,
    message: data.message,
    linkPathOrUrl: data.linkUrl,
  });
}

export async function createNotification(
  userId: string,
  data: {
    title: string;
    message: string;
    type?: string;
    linkUrl?: string;
  }
) {
  const created = await prisma.notification.create({
    data: {
      userId,
      title: data.title,
      message: data.message,
      type: data.type || "system",
      linkUrl: data.linkUrl || null,
    },
  });

  await emailUserById(userId, {
    title: data.title,
    message: data.message,
    linkUrl: data.linkUrl,
  });

  return created;
}

export async function broadcastCohortNotification(data: {
  title: string;
  message: string;
  type?: string;
  linkUrl?: string;
}) {
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    select: { id: true },
  });

  if (students.length === 0) return { count: 0 };

  const records = students.map((s) => ({
    userId: s.id,
    title: data.title,
    message: data.message,
    type: data.type || "cohort",
    linkUrl: data.linkUrl || null,
  }));

  const res = await prisma.notification.createMany({
    data: records,
  });

  return { count: res.count };
}

export async function notifyAdmins(data: {
  title: string;
  message: string;
  type?: string;
  linkUrl?: string;
}) {
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true, email: true, fullName: true },
  });

  let createdCount = 0;
  if (admins.length > 0) {
    const res = await prisma.notification.createMany({
      data: admins.map((admin) => ({
        userId: admin.id,
        title: data.title,
        message: data.message,
        type: data.type || "system",
        linkUrl: data.linkUrl || null,
      })),
    });
    createdCount = res.count;
  }

  if (isEmailConfigured()) {
    const realAdminEmails = admins
      .map((a) => a.email)
      .filter((e) => e && !e.endsWith("@sikshalive.in"));
    const fallbackAdmin = process.env.SMTP_ADMIN_EMAIL?.trim() || process.env.SMTP_USER?.trim();
    const targets = Array.from(
      new Set(realAdminEmails.length > 0 ? realAdminEmails : fallbackAdmin ? [fallbackAdmin] : [])
    );

    await Promise.all(
      targets.map((to) =>
        sendTransactionalEmail({
          to,
          recipientName: "SikshaLive Admin",
          subject: `[Admin Alert] ${data.title}`,
          title: data.title,
          message: data.message,
          linkPathOrUrl: data.linkUrl || "/admin/queries",
          ctaLabel: "Open Admin Studio",
        })
      )
    );
  }

  return { count: createdCount };
}

export async function sendWelcomeNotifications(userId: string, fullName: string) {
  await createNotification(userId, {
    title: "Welcome to SikshaLive!",
    message:
      "Your scholar workspace is ready. Explore live cohorts, start watching lessons, and chat directly with instructors anytime.",
    type: "announcement",
    linkUrl: "/courses",
  });

  await notifyAdmins({
    title: `New Scholar Registered: ${fullName}`,
    message: `${fullName} just created a student account on SikshaLive.`,
    type: "system",
    linkUrl: "/admin/students",
  });
}
