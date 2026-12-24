import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

export async function GET() {
  const kits = await prisma.kit.findMany({
    include: {
      items: { include: { product: true } },
      images: { orderBy: { order: "asc" } },
      discountRule: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(kits);
}

export async function POST(request: Request) {
  const body = await request.json();

  if (!body.name || !Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: "Informe um nome e ao menos um produto no kit." },
      { status: 400 },
    );
  }

  const images: string[] = Array.isArray(body.images) ? body.images : [];

  const kit = await prisma.kit.create({
    data: {
      name: body.name,
      slug: slugify(body.name),
      description: body.description || null,
      discountRuleId: body.discountRuleId || null,
      featured: body.featured ?? false,
      items: {
        create: body.items.map((item: { productId: string; quantity: number }) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      },
      images: {
        create: images.map((url, i) => ({ url, order: i })),
      },
    },
    include: {
      items: { include: { product: true } },
      images: { orderBy: { order: "asc" } },
      discountRule: true,
    },
  });

  return NextResponse.json(kit, { status: 201 });
}
