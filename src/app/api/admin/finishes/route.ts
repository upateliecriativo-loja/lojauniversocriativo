import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const finishes = await prisma.finish.findMany({
    include: { products: { select: { id: true, name: true } } },
    orderBy: { order: "asc" },
  });
  return NextResponse.json(finishes);
}

export async function POST(request: Request) {
  const body = await request.json();

  if (!body.name || typeof body.name !== "string") {
    return NextResponse.json({ error: "Nome é obrigatório." }, { status: 400 });
  }

  const productIds: string[] = Array.isArray(body.productIds) ? body.productIds : [];
  const isDefault = Boolean(body.isDefault);
  const extraCostCents = Number.isFinite(body.extraCostCents) ? Math.max(0, Math.round(body.extraCostCents)) : 0;

  const finish = await prisma.$transaction(async (tx) => {
    if (isDefault) {
      await tx.finish.updateMany({ data: { isDefault: false }, where: { isDefault: true } });
    }
    return tx.finish.create({
      data: {
        name: body.name,
        active: body.active ?? true,
        isDefault,
        extraCostCents,
        products: { connect: productIds.map((id) => ({ id })) },
      },
      include: { products: { select: { id: true, name: true } } },
    });
  });

  return NextResponse.json(finish, { status: 201 });
}
