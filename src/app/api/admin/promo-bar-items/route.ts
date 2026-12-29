import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PROMO_ICON_KEYS } from "@/lib/promo-icons";

export async function POST(request: Request) {
  const body = await request.json();
  const icon = typeof body.icon === "string" && PROMO_ICON_KEYS.includes(body.icon) ? body.icon : PROMO_ICON_KEYS[0];
  const text = typeof body.text === "string" ? body.text.trim() : "";

  if (!text) {
    return NextResponse.json({ error: "Texto é obrigatório." }, { status: 400 });
  }

  const count = await prisma.promoBarItem.count();
  const item = await prisma.promoBarItem.create({
    data: { icon, text, order: count },
  });

  return NextResponse.json(item);
}
