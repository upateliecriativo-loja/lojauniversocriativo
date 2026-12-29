import { NextRequest, NextResponse } from "next/server";
import { findValidCoupon } from "@/lib/coupon";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const code = typeof body.code === "string" ? body.code : "";
  const subtotalCents = Number(body.subtotalCents) || 0;

  const coupon = await findValidCoupon(code);
  if (!coupon) {
    return NextResponse.json({ error: "Cupom inválido ou expirado." }, { status: 404 });
  }

  const discountCents = Math.round(subtotalCents * (coupon.percent / 100));

  return NextResponse.json({
    code: coupon.code,
    name: coupon.name,
    percent: coupon.percent,
    discountCents,
  });
}
