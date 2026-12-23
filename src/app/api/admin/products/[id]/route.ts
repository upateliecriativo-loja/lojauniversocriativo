import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validation/product";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  // Toggle simples (ex: { active: false }) sem precisar reenviar tudo
  if (Object.keys(body).length <= 2 && ("active" in body || "featured" in body)) {
    const product = await prisma.product.update({ where: { id }, data: body });
    return NextResponse.json(product);
  }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { images, variants, categoryId, ...fields } = parsed.data;

  const product = await prisma.$transaction(async (tx) => {
    await tx.productImage.deleteMany({ where: { productId: id } });
    await tx.productVariant.deleteMany({ where: { productId: id } });
    return tx.product.update({
      where: { id },
      data: {
        ...fields,
        categoryId: categoryId || null,
        images: { create: images.map((img, i) => ({ ...img, order: i })) },
        variants: { create: variants },
      },
      include: { images: true, variants: true },
    });
  });

  return NextResponse.json(product);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
