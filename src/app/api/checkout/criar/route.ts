import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveShipping, type ShippingProduct } from "@/lib/shipping";
import { mpPreference, centsToAmount } from "@/lib/mercadopago";
import { applyDiscountRule, allocateProportionally } from "@/lib/discount";
import { findValidCoupon } from "@/lib/coupon";
import { resend, EMAIL_FROM } from "@/lib/resend";
import { orderReceivedEmail, newOrderAdminEmail } from "@/lib/emails/templates";

type CheckoutItem = {
  productId: string;
  variantId?: string;
  finishId?: string;
  quantity: number;
  isKitBuilder?: boolean;
  kitId?: string;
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
  couponCode?: string | null;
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
  const kitIds = [...new Set(items.map((i) => i.kitId).filter((id): id is string => Boolean(id)))];

  const [products, finishes, kits] = await Promise.all([
    prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { variants: true, discountRule: true },
    }),
    prisma.finish.findMany({ where: { id: { in: finishIds } } }),
    kitIds.length
      ? prisma.kit.findMany({
          where: { id: { in: kitIds }, active: true },
          include: { items: true, discountRule: true },
        })
      : Promise.resolve([]),
  ]);
  const productMap = new Map(products.map((p) => [p.id, p]));
  const finishMap = new Map(finishes.map((f) => [f.id, f]));
  const kitMap = new Map(kits.map((k) => [k.id, k]));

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
    kitId?: string;
    images: string[];
    itemsCount: number;
  }> = [];

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product || item.quantity < 1) {
      return NextResponse.json({ error: "Item do carrinho inválido." }, { status: 400 });
    }

    let quantity = item.quantity;
    if (item.kitId) {
      const kit = kitMap.get(item.kitId);
      const canonicalItem = kit?.items.find((ki) => ki.productId === item.productId);
      if (!kit || !canonicalItem) {
        return NextResponse.json({ error: "Item de kit inválido." }, { status: 400 });
      }
      quantity = canonicalItem.quantity;
    }

    const variant = item.variantId ? product.variants.find((v) => v.id === item.variantId) : undefined;
    const finish = item.finishId ? finishMap.get(item.finishId) : undefined;
    const basePriceCents = variant?.priceCents ?? product.basePriceCents;
    const finishExtraCents = (finish?.extraCostCents ?? 0) * (variant?.unitsCount ?? 1);
    const unitPriceCents = basePriceCents + finishExtraCents;

    shippingProducts.push({
      id: product.id,
      width: product.widthCm,
      height: product.heightCm,
      length: product.depthCm,
      weight: product.weightGrams / 1000,
      insuranceValue: unitPriceCents / 100,
      quantity,
    });

    resolvedItems.push({
      productId: product.id,
      variantId: variant?.id,
      productName: variant ? `${product.name} — ${variant.name}` : product.name,
      quantity,
      basePriceCents,
      finishExtraCents,
      unitPriceCents,
      isKitBuilder: Boolean(item.isKitBuilder),
      kitId: item.kitId,
      images: item.personalization?.images ?? [],
      itemsCount: (variant?.unitsCount ?? 1) * quantity,
    });
  }

  // Kits fixos (montados pelo admin): confere se todos os itens oficiais do kit
  // foram enviados (nenhum faltando, nenhum a mais) antes de aplicar o desconto.
  for (const kitId of kitIds) {
    const kit = kitMap.get(kitId);
    if (!kit) {
      return NextResponse.json({ error: "Kit indisponível." }, { status: 400 });
    }
    const submitted = resolvedItems.filter((i) => i.kitId === kitId);
    const submittedProductIds = new Set(submitted.map((i) => i.productId));
    const canonicalProductIds = new Set(kit.items.map((ki) => ki.productId));
    const complete =
      submittedProductIds.size === canonicalProductIds.size &&
      [...canonicalProductIds].every((id) => submittedProductIds.has(id));
    if (!complete) {
      return NextResponse.json(
        { error: "Faltam itens para completar o kit. Personalize todos os produtos do kit." },
        { status: 400 },
      );
    }
  }

  // "Monte seu kit": se houver 3+ produtos distintos marcados como parte de um kit
  // montado pelo cliente, aplica a regra de desconto configurada no admin sobre o
  // valor base desses itens (o acabamento continua cobrado à parte, sem desconto).
  const kitBuilderIndices = resolvedItems
    .map((_, i) => i)
    .filter((i) => resolvedItems[i].isKitBuilder);

  if (kitBuilderIndices.length > 0) {
    const totalItemsCount = kitBuilderIndices.reduce(
      (sum, i) => sum + resolvedItems[i].itemsCount,
      0,
    );
    const kitBuilderRule = await prisma.discountRule.findFirst({
      where: { isKitBuilderRule: true, active: true },
    });

    if (kitBuilderRule && totalItemsCount >= kitBuilderRule.minQuantity) {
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

  // Kits fixos: aplica o desconto configurado no próprio kit sobre o valor base
  // dos seus itens (acabamentos continuam cobrados à parte, sem desconto).
  for (const kitId of kitIds) {
    const kit = kitMap.get(kitId)!;
    if (!kit.discountRule) continue;

    const indices = resolvedItems
      .map((_, i) => i)
      .filter((i) => resolvedItems[i].kitId === kitId);
    const baseTotals = indices.map((i) => resolvedItems[i].basePriceCents * resolvedItems[i].quantity);
    const baseSubtotal = baseTotals.reduce((a, b) => a + b, 0);
    const discountedBaseSubtotal = applyDiscountRule(baseSubtotal, kit.discountRule);
    const allocated = allocateProportionally(discountedBaseSubtotal, baseTotals);

    indices.forEach((i, k) => {
      const item = resolvedItems[i];
      const newBasePerUnit = Math.round(allocated[k] / item.quantity);
      item.basePriceCents = newBasePerUnit;
      item.unitPriceCents = newBasePerUnit + item.finishExtraCents;
    });
  }

  // Produtos avulsos (fora de kit): aplica a regra de desconto configurada no
  // próprio produto sobre o valor base do item (acabamento continua sem desconto).
  resolvedItems.forEach((item) => {
    if (item.kitId || item.isKitBuilder) return;
    const product = productMap.get(item.productId)!;
    if (!product.discountRule) return;

    const baseTotal = item.basePriceCents * item.quantity;
    const discountedBaseTotal = applyDiscountRule(baseTotal, product.discountRule);
    const newBasePerUnit = Math.round(discountedBaseTotal / item.quantity);
    item.basePriceCents = newBasePerUnit;
    item.unitPriceCents = newBasePerUnit + item.finishExtraCents;
  });

  const subtotalCents = resolvedItems.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);

  let shippingCents: number;
  let shippingServiceName: string;
  try {
    const quotes = await resolveShipping({ cep, cpf, subtotalCents, products: shippingProducts });
    const chosen = quotes.find((q) => q.id === body.shippingServiceId);
    if (!chosen) {
      return NextResponse.json({ error: "Opção de frete inválida. Calcule novamente." }, { status: 400 });
    }
    shippingCents = chosen.priceCents;
    shippingServiceName = chosen.companyName ? `${chosen.companyName} - ${chosen.name}` : chosen.name;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Não foi possível confirmar o frete." }, { status: 502 });
  }

  let couponId: string | null = null;
  let couponCode: string | null = null;
  let discountCents = 0;

  if (body.couponCode) {
    const coupon = await findValidCoupon(body.couponCode);
    if (!coupon) {
      return NextResponse.json({ error: "Cupom inválido ou expirado." }, { status: 400 });
    }
    couponId = coupon.id;
    couponCode = coupon.code;
    discountCents = Math.round(subtotalCents * (coupon.percent / 100));

    const baseTotals = resolvedItems.map((item) => item.unitPriceCents * item.quantity);
    const allocated = allocateProportionally(subtotalCents - discountCents, baseTotals);
    resolvedItems.forEach((item, idx) => {
      item.unitPriceCents = Math.round(allocated[idx] / item.quantity);
    });
  }

  const discountedSubtotalCents = resolvedItems.reduce(
    (sum, i) => sum + i.unitPriceCents * i.quantity,
    0,
  );
  const totalCents = discountedSubtotalCents + shippingCents;

  const order = await prisma.order.create({
    data: {
      totalCents,
      shippingCents,
      shippingServiceName,
      couponId,
      couponCode,
      discountCents,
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
          kitId: item.kitId,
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

    const { subject, html } = orderReceivedEmail({
      orderId: order.id,
      customerName: customer.name,
      totalCents,
      trackLink: `${origin}/checkout/retorno?pedido=${order.id}`,
    });
    resend.emails
      .send({ from: EMAIL_FROM, to: customer.email, subject, html })
      .catch((err) => console.error("Falha ao enviar e-mail de pedido recebido:", err));

    const config = await prisma.siteConfig.findUnique({ where: { id: 1 } });
    if (config?.ordersNotificationEmail) {
      const adminEmail = newOrderAdminEmail({
        orderId: order.id,
        customerName: customer.name,
        customerEmail: customer.email,
        totalCents,
        adminLink: `${origin}/admin/pedidos/${order.id}`,
      });
      resend.emails
        .send({ from: EMAIL_FROM, to: config.ordersNotificationEmail, ...adminEmail })
        .catch((err) => console.error("Falha ao enviar e-mail de novo pedido ao admin:", err));
    }

    return NextResponse.json({ orderId: order.id, initPoint: preference.init_point });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Pedido criado, mas houve um problema ao iniciar o pagamento. Tente novamente." },
      { status: 502 },
    );
  }
}
