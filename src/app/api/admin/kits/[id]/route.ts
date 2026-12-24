import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  const { items, images, ...rest } = body as {
    items?: { productId: string; quantity: number }[];
    images?: string[];
    [key: string]: unknown;
  };

  const kit = await prisma.$transaction(async (tx) => {
    if (Array.isArray(items)) {
      await tx.kitItem.deleteMany({ where: { kitId: id } });
    }
    if (Array.isArray(images)) {
      await tx.kitImage.deleteMany({ where: { kitId: id } });
    }

    return tx.kit.update({
      where: { id },
      data: {
        ...rest,
        ...(Array.isArray(items)
          ? { items: { create: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) } }
          : {}),
        ...(Array.isArray(images)
          ? { images: { create: images.map((url, i) => ({ url, order: i })) } }
          : {}),
      },
      include: {
        items: { include: { product: true } },
        images: { orderBy: { order: "asc" } },
        discountRule: true,
      },
    });
  });

  return NextResponse.json(kit);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await prisma.kit.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
