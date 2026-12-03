-- CreateTable: Promo / Discount Coupons
CREATE TABLE IF NOT EXISTS "Coupon" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "discountType" TEXT NOT NULL DEFAULT 'PERCENT',
    "discountValue" INTEGER NOT NULL,
    "maxRedemptions" INTEGER,
    "redeemedCount" INTEGER NOT NULL DEFAULT 0,
    "courseId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Coupon_pkey" PRIMARY KEY ("id")
);

-- AlterTable: Track promo discounts & single-dispatch payment receipts on PaymentOrder
ALTER TABLE "PaymentOrder" ADD COLUMN IF NOT EXISTS "couponId" TEXT;
ALTER TABLE "PaymentOrder" ADD COLUMN IF NOT EXISTS "couponCode" TEXT;
ALTER TABLE "PaymentOrder" ADD COLUMN IF NOT EXISTS "discountPaise" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "PaymentOrder" ADD COLUMN IF NOT EXISTS "receiptSentAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Coupon_code_key" ON "Coupon"("code");
CREATE INDEX IF NOT EXISTS "Coupon_code_isActive_idx" ON "Coupon"("code", "isActive");
CREATE INDEX IF NOT EXISTS "Coupon_courseId_idx" ON "Coupon"("courseId");
CREATE INDEX IF NOT EXISTS "PaymentOrder_couponId_idx" ON "PaymentOrder"("couponId");

-- AddForeignKey: Coupon -> Course
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'Coupon_courseId_fkey'
    ) THEN
        ALTER TABLE "Coupon"
        ADD CONSTRAINT "Coupon_courseId_fkey"
        FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

-- AddForeignKey: PaymentOrder -> Coupon
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'PaymentOrder_couponId_fkey'
    ) THEN
        ALTER TABLE "PaymentOrder"
        ADD CONSTRAINT "PaymentOrder_couponId_fkey"
        FOREIGN KEY ("couponId") REFERENCES "Coupon"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;
