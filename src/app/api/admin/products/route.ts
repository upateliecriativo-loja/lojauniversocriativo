import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validation/product";

export async function GET() {
  const products = await prisma.product.findMany({
    include: { category: true, images: true, variants: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = productSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { images, variants, categoryId, ...fields } = parsed.data;
  const productCount = await prisma.product.count();

  const product = await prisma.product.create({
    data: {
      ...fields,
      order: productCount,
      categoryId: categoryId || null,
      images: { create: images.map((img, i) => ({ ...img, order: i })) },
      variants: { create: variants },
    },
    include: { images: true, variants: true },
  });

  return NextResponse.json(product, { status: 201 });
}
