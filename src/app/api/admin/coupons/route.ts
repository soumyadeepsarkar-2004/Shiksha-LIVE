/**
 * @module src/app/api/admin/coupons/route.ts
 * @description Admin CRUD endpoints for managing cohort promo / discount coupons.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";
import { recordAuditLog } from "@/lib/audit";
import { normalizeCouponCode } from "@/lib/coupons";

const createCouponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "Code must be 3–32 characters")
      .max(32, "Code must be 3–32 characters")
      .regex(/^[A-Za-z0-9_-]+$/, "Code may only contain letters, numbers, '-' or '_'"),
    description: z.string().trim().max(160).optional().nullable(),
    discountType: z.enum(["PERCENT", "FIXED_PAISE"]),
    discountValue: z.number().int().positive("Discount value must be positive"),
    maxRedemptions: z.number().int().positive().max(100000).optional().nullable(),
    courseId: z.string().trim().min(1).optional().nullable(),
    expiresAt: z.string().datetime().optional().nullable(),
  })
  .refine(
    (v) => (v.discountType === "PERCENT" ? v.discountValue >= 1 && v.discountValue <= 100 : true),
    { message: "Percentage discount must be between 1 and 100" }
  );

const updateCouponSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean().optional(),
  maxRedemptions: z.number().int().positive().max(100000).optional().nullable(),
});

export async function GET() {
  try {
    await requireAdmin();

    const [coupons, courses] = await Promise.all([
      prisma.coupon.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          course: { select: { id: true, title: true, batchTag: true } },
        },
      }),
      prisma.course.findMany({
        orderBy: { createdAt: "desc" },
        select: { id: true, title: true, batchTag: true, pricePaise: true },
      }),
    ]);

    return NextResponse.json({ success: true, data: { coupons, courses } });
  } catch (error) {
    return handleApiError(error, "COUPON_LIST_ERROR", "Unable to fetch promo coupons");
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = createCouponSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const code = normalizeCouponCode(parsed.data.code);
    const existing = await prisma.coupon.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: { code: "COUPON_EXISTS", message: `Code ${code} already exists` } },
        { status: 409 }
      );
    }

    if (parsed.data.courseId) {
      const course = await prisma.course.findUnique({
        where: { id: parsed.data.courseId },
        select: { id: true },
      });
      if (!course) {
        return NextResponse.json(
          { success: false, error: { code: "COURSE_NOT_FOUND", message: "Selected course not found" } },
          { status: 404 }
        );
      }
    }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        description: parsed.data.description || null,
        discountType: parsed.data.discountType,
        discountValue: parsed.data.discountValue,
        maxRedemptions: parsed.data.maxRedemptions ?? null,
        courseId: parsed.data.courseId || null,
        expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
      },
      include: {
        course: { select: { id: true, title: true, batchTag: true } },
      },
    });

    await recordAuditLog({
      actorId: admin.sub,
      actorEmail: admin.email,
      action: "COUPON_CREATED",
      targetType: "Coupon",
      targetId: coupon.id,
      metadata: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        courseId: coupon.courseId,
      },
      req,
    });

    return NextResponse.json({ success: true, data: { coupon } }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "COUPON_CREATE_ERROR", "Unable to create promo coupon");
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = updateCouponSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: parsed.error.errors[0].message },
        },
        { status: 400 }
      );
    }

    const coupon = await prisma.coupon.update({
      where: { id: parsed.data.id },
      data: {
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
        ...(parsed.data.maxRedemptions !== undefined
          ? { maxRedemptions: parsed.data.maxRedemptions }
          : {}),
      },
      include: {
        course: { select: { id: true, title: true, batchTag: true } },
      },
    });

    await recordAuditLog({
      actorId: admin.sub,
      actorEmail: admin.email,
      action: "COUPON_UPDATED",
      targetType: "Coupon",
      targetId: coupon.id,
      metadata: { isActive: coupon.isActive, maxRedemptions: coupon.maxRedemptions },
      req,
    });

    return NextResponse.json({ success: true, data: { coupon } });
  } catch (error) {
    return handleApiError(error, "COUPON_UPDATE_ERROR", "Unable to update promo coupon");
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "Coupon id is required" } },
        { status: 400 }
      );
    }

    const existing = await prisma.coupon.findUnique({ where: { id }, select: { id: true, code: true } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Coupon not found" } },
        { status: 404 }
      );
    }

    await prisma.coupon.delete({ where: { id } });

    await recordAuditLog({
      actorId: admin.sub,
      actorEmail: admin.email,
      action: "COUPON_DELETED",
      targetType: "Coupon",
      targetId: id,
      metadata: { code: existing.code },
      req,
    });

    return NextResponse.json({ success: true, data: { deletedId: id } });
  } catch (error) {
    return handleApiError(error, "COUPON_DELETE_ERROR", "Unable to delete promo coupon");
  }
}
