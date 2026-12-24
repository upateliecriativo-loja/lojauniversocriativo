import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  const { productIds, isDefault, ...rest } = body;

  const finish = await prisma.$transaction(async (tx) => {
    if (isDefault === true) {
      await tx.finish.updateMany({
        data: { isDefault: false },
        where: { isDefault: true, id: { not: id } },
      });
    }
    return tx.finish.update({
      where: { id },
      data: {
        ...rest,
        ...(isDefault !== undefined ? { isDefault } : {}),
        ...(Array.isArray(productIds)
          ? { products: { set: productIds.map((pid: string) => ({ id: pid })) } }
          : {}),
      },
      include: { products: { select: { id: true, name: true } } },
    });
  });

  return NextResponse.json(finish);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await prisma.finish.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
