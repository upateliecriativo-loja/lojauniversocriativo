import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateShipping, type ShippingProduct } from "@/lib/melhor-envio";
import { mpPreference, centsToAmount } from "@/lib/mercadopago";
import { applyDiscountRule, allocateProportionally } from "@/lib/discount";

type CheckoutItem = {
  productId: string;
  variantId?: string;
  finishId?: string;
  quantity: number;
  isKitBuilder?: boolean;
  personalization: { mode: "upload" | "modelo-pronto"; images: string[] };
};

type CheckoutBody = {
  customer?: { name?: string; email?: string; cpf?: string; phone?: string };
  address?: {
    recipient?: string;
    zipCode?: string;
    street?: string;
    number?: string;
    complement?: string;
    district?: string;
    city?: string;
    state?: string;
  };
  shippingServiceId?: number;
  items?: CheckoutItem[];
};

export async function POST(request: NextRequest) {
  const body: CheckoutBody = await request.json().catch(() => ({}));

  const customer = body.customer ?? {};
  const address = body.address ?? {};
  const items = Array.isArray(body.items) ? body.items : [];
  const cep = (address.zipCode ?? "").replace(/\D/g, "");
  const cpf = (customer.cpf ?? "").replace(/\D/g, "");

  if (
    !customer.name ||
    !customer.email ||
    cpf.length !== 11 ||
    !address.street ||
    !address.number ||
    !address.district ||
    !address.city ||
    !address.state ||
    cep.length !== 8 ||
    items.length === 0 ||
    !body.shippingServiceId
  ) {
    return NextResponse.json({ error: "Preencha todos os campos obrigatórios." }, { status: 400 });
  }

  const productIds = [...new Set(items.map((i) => i.productId))];
  const finishIds = [...new Set(items.map((i) => i.finishId).filter((id): id is string => Boolean(id)))];

  const [products, finishes] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: productIds } }, include: { variants: true } }),
    prisma.finish.findMany({ where: { id: { in: finishIds } } }),
  ]);
  const productMap = new Map(products.map((p) => [p.id, p]));
  const finishMap = new Map(finishes.map((f) => [f.id, f]));

  const shippingProducts: ShippingProduct[] = [];
  const resolvedItems: Array<{
    productId: string;
    variantId?: string;
    productName: string;
    quantity: number;
    basePriceCents: number;
    finishExtraCents: number;
    unitPriceCents: number;
    isKitBuilder: boolean;
    images: string[];
  }> = [];

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product || item.quantity < 1) {
      return NextResponse.json({ error: "Item do carrinho inválido." }, { status: 400 });
    }
    const variant = item.variantId ? product.variants.find((v) => v.id === item.variantId) : undefined;
    const finish = item.finishId ? finishMap.get(item.finishId) : undefined;
    const basePriceCents = variant?.priceCents ?? product.basePriceCents;
    const finishExtraCents = finish?.extraCostCents ?? 0;
    const unitPriceCents = basePriceCents + finishExtraCents;

    shippingProducts.push({
      id: product.id,
      width: product.widthCm,
      height: product.heightCm,
      length: product.depthCm,
      weight: product.weightGrams / 1000,
      insuranceValue: unitPriceCents / 100,
      quantity: item.quantity,
    });

    resolvedItems.push({
      productId: product.id,
      variantId: variant?.id,
      productName: variant ? `${product.name} — ${variant.name}` : product.name,
      quantity: item.quantity,
      basePriceCents,
      finishExtraCents,
      unitPriceCents,
      isKitBuilder: Boolean(item.isKitBuilder),
      images: item.personalization?.images ?? [],
    });
  }

  // "Monte seu kit": se houver 3+ produtos distintos marcados como parte de um kit
  // montado pelo cliente, aplica a regra de desconto configurada no admin sobre o
  // valor base desses itens (o acabamento continua cobrado à parte, sem desconto).
  const kitBuilderIndices = resolvedItems
    .map((_, i) => i)
    .filter((i) => resolvedItems[i].isKitBuilder);

  if (kitBuilderIndices.length > 0) {
    const distinctProducts = new Set(kitBuilderIndices.map((i) => resolvedItems[i].productId));
    const kitBuilderRule = await prisma.discountRule.findFirst({
      where: { isKitBuilderRule: true, active: true },
    });

    if (kitBuilderRule && distinctProducts.size >= kitBuilderRule.minQuantity) {
      const baseTotals = kitBuilderIndices.map(
        (i) => resolvedItems[i].basePriceCents * resolvedItems[i].quantity,
      );
      const baseSubtotal = baseTotals.reduce((a, b) => a + b, 0);
      const discountedBaseSubtotal = applyDiscountRule(baseSubtotal, kitBuilderRule);
      const allocated = allocateProportionally(discountedBaseSubtotal, baseTotals);

      kitBuilderIndices.forEach((i, k) => {
        const item = resolvedItems[i];
        const newBaseTotal = allocated[k];
        const newBasePerUnit = Math.round(newBaseTotal / item.quantity);
        item.basePriceCents = newBasePerUnit;
        item.unitPriceCents = newBasePerUnit + item.finishExtraCents;
      });
    }
  }

  let shippingCents: number;
  let shippingServiceName: string;
  try {
    const quotes = await calculateShipping({ toPostalCode: cep, products: shippingProducts });
    const chosen = quotes.find((q) => q.id === body.shippingServiceId);
    if (!chosen) {
      return NextResponse.json({ error: "Opção de frete inválida. Calcule novamente." }, { status: 400 });
    }
    shippingCents = chosen.priceCents;
    shippingServiceName = `${chosen.companyName} - ${chosen.name}`;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Não foi possível confirmar o frete." }, { status: 502 });
  }

  const subtotalCents = resolvedItems.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);
  const totalCents = subtotalCents + shippingCents;

  const order = await prisma.order.create({
    data: {
      totalCents,
      shippingCents,
      shippingServiceName,
      customerName: customer.name,
      customerEmail: customer.email,
      customerCpf: cpf,
      customerPhone: customer.phone,
      shippingRecipient: address.recipient || customer.name,
      shippingZipCode: cep,
      shippingStreet: address.street,
      shippingNumber: address.number,
      shippingComplement: address.complement,
      shippingDistrict: address.district,
      shippingCity: address.city,
      shippingState: address.state,
      items: {
        create: resolvedItems.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          personalizationImages: {
            create: item.images.map((url, idx) => ({ url, order: idx })),
          },
        })),
      },
    },
  });

  const origin = request.nextUrl.origin;
  const [firstName, ...rest] = customer.name.trim().split(" ");

  try {
    const preference = await mpPreference.create({
      body: {
        items: [
          ...resolvedItems.map((item, idx) => ({
            id: `${order.id}-${idx}`,
            title: item.productName,
            quantity: item.quantity,
            currency_id: "BRL",
            unit_price: centsToAmount(item.unitPriceCents),
          })),
          {
            id: `${order.id}-frete`,
            title: `Frete - ${shippingServiceName}`,
            quantity: 1,
            currency_id: "BRL",
            unit_price: centsToAmount(shippingCents),
          },
        ],
        payer: {
          name: firstName,
          surname: rest.join(" ") || undefined,
          email: customer.email,
          identification: { type: "CPF", number: cpf },
        },
        external_reference: order.id,
        notification_url: `${origin}/api/mercadopago/webhook`,
        back_urls: {
          success: `${origin}/checkout/retorno?pedido=${order.id}`,
          pending: `${origin}/checkout/retorno?pedido=${order.id}`,
          failure: `${origin}/checkout/retorno?pedido=${order.id}`,
        },
        auto_return: "approved",
      },
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { mpPreferenceId: preference.id },
    });

    return NextResponse.json({ orderId: order.id, initPoint: preference.init_point });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Pedido criado, mas houve um problema ao iniciar o pagamento. Tente novamente." },
      { status: 502 },
    );
  }
}
