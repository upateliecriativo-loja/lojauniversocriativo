import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateShipping, type ShippingProduct } from "@/lib/melhor-envio";

type FreteItem = { productId: string; variantId?: string; quantity: number };

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const cep = typeof body?.cep === "string" ? body.cep.replace(/\D/g, "") : "";
  const items: FreteItem[] = Array.isArray(body?.items) ? body.items : [];

  if (cep.length !== 8 || items.length === 0) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const productIds = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: { variants: true },
  });
  const productMap = new Map(products.map((p) => [p.id, p]));

  const shippingProducts: ShippingProduct[] = [];
  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product || item.quantity < 1) continue;
    const variant = item.variantId
      ? product.variants.find((v) => v.id === item.variantId)
      : undefined;
    const priceCents = variant?.priceCents ?? product.basePriceCents;

    shippingProducts.push({
      id: product.id,
      width: product.widthCm,
      height: product.heightCm,
      length: product.depthCm,
      weight: product.weightGrams / 1000,
      insuranceValue: priceCents / 100,
      quantity: item.quantity,
    });
  }

  if (shippingProducts.length === 0) {
    return NextResponse.json({ error: "Produtos inválidos." }, { status: 400 });
  }

  try {
    const quotes = await calculateShipping({ toPostalCode: cep, products: shippingProducts });
    return NextResponse.json({ quotes });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Não foi possível calcular o frete." }, { status: 502 });
  }
}
