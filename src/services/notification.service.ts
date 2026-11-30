/**
 * @module src/services/notification.service.ts
 * @description Persistent database-backed notification service for student alerts,
 * cohort broadcasts, assessment unlocks, and live masterclass timetable schedules.
 */
import prisma from "@/lib/prisma";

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

export async function createNotification(
  userId: string,
  data: {
    title: string;
    message: string;
    type?: string;
    linkUrl?: string;
  }
) {
  return prisma.notification.create({
    data: {
      userId,
      title: data.title,
      message: data.message,
      type: data.type || "system",
      linkUrl: data.linkUrl || null,
    },
  });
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
