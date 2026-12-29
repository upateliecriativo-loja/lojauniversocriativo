import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json();
  const ids: string[] = Array.isArray(body.ids) ? body.ids : [];

  if (ids.length === 0) {
    return NextResponse.json({ error: "Lista de itens vazia." }, { status: 400 });
  }

  await prisma.$transaction(
    ids.map((id, index) => prisma.promoBarItem.update({ where: { id }, data: { order: index } })),
  );

  return NextResponse.json({ ok: true });
}
