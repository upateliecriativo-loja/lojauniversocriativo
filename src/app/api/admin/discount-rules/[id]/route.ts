import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const { isKitBuilderRule, ...rest } = body;

  const rule = await prisma.$transaction(async (tx) => {
    if (isKitBuilderRule === true) {
      await tx.discountRule.updateMany({
        data: { isKitBuilderRule: false },
        where: { isKitBuilderRule: true, id: { not: id } },
      });
    }
    return tx.discountRule.update({
      where: { id },
      data: {
        ...rest,
        ...(isKitBuilderRule !== undefined ? { isKitBuilderRule } : {}),
      },
    });
  });

  return NextResponse.json(rule);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await prisma.discountRule.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
