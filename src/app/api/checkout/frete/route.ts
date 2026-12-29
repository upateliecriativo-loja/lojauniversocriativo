import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveShipping, type ShippingProduct } from "@/lib/shipping";

type FreteItem = { productId: string; variantId?: string; quantity: number; kitId?: string };

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const cep = typeof body?.cep === "string" ? body.cep.replace(/\D/g, "") : "";
  const cpf = typeof body?.cpf === "string" ? body.cpf.replace(/\D/g, "") : "";
  const subtotalCents = typeof body?.subtotalCents === "number" ? body.subtotalCents : 0;
  const items: FreteItem[] = Array.isArray(body?.items) ? body.items : [];

  if (cep.length !== 8 || items.length === 0) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const productIds = [...new Set(items.map((i) => i.productId))];
  const kitIds = [...new Set(items.map((i) => i.kitId).filter((id): id is string => Boolean(id)))];
  const [products, kits] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: productIds } }, include: { variants: true } }),
    kitIds.length
      ? prisma.kit.findMany({ where: { id: { in: kitIds } }, include: { items: true } })
      : Promise.resolve([]),
  ]);
  const productMap = new Map(products.map((p) => [p.id, p]));
  const kitMap = new Map(kits.map((k) => [k.id, k]));

  const shippingProducts: ShippingProduct[] = [];
  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product || item.quantity < 1) continue;
    const variant = item.variantId
      ? product.variants.find((v) => v.id === item.variantId)
      : undefined;
    const priceCents = variant?.priceCents ?? product.basePriceCents;

    let quantity = item.quantity;
    if (item.kitId) {
      const canonicalItem = kitMap.get(item.kitId)?.items.find((ki) => ki.productId === item.productId);
      if (canonicalItem) quantity = canonicalItem.quantity;
    }

    shippingProducts.push({
      id: product.id,
      width: product.widthCm,
      height: product.heightCm,
      length: product.depthCm,
      weight: product.weightGrams / 1000,
      insuranceValue: priceCents / 100,
      quantity,
    });
  }

  if (shippingProducts.length === 0) {
    return NextResponse.json({ error: "Produtos inválidos." }, { status: 400 });
  }

  try {
    const quotes = await resolveShipping({ cep, cpf, subtotalCents, products: shippingProducts });
    return NextResponse.json({ quotes });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Não foi possível calcular o frete." }, { status: 502 });
  }
}
