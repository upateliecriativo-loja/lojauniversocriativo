import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  const data: Record<string, unknown> = {};
  if (body.code !== undefined) data.code = String(body.code).trim().toUpperCase();
  if (body.name !== undefined) data.name = body.name || null;
  if (body.percent !== undefined) {
    const percent = Number(body.percent);
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100) {
      return NextResponse.json({ error: "Percentual deve ser entre 1 e 100." }, { status: 400 });
    }
    data.percent = percent;
  }
  if (body.active !== undefined) data.active = body.active;
  if (body.expiresAt !== undefined) data.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

  try {
    const coupon = await prisma.coupon.update({ where: { id }, data });
    return NextResponse.json(coupon);
  } catch (err: unknown) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: "Já existe um cupom com este código." }, { status: 409 });
    }
    throw err;
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
