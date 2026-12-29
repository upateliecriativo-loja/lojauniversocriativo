import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PROMO_ICON_KEYS } from "@/lib/promo-icons";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  const data: { icon?: string; text?: string } = {};
  if (typeof body.icon === "string" && PROMO_ICON_KEYS.includes(body.icon)) data.icon = body.icon;
  if (typeof body.text === "string") data.text = body.text.trim();

  const item = await prisma.promoBarItem.update({ where: { id }, data });
  return NextResponse.json(item);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await prisma.promoBarItem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
