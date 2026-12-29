import { prisma } from "@/lib/prisma";

export async function findValidCoupon(rawCode: string) {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.active) return null;
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) return null;

  return coupon;
}
