import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mpPayment } from "@/lib/mercadopago";

function mapPaymentStatus(status: string | undefined) {
  switch (status) {
    case "approved":
      return "PAGO" as const;
    case "rejected":
    case "cancelled":
      return "CANCELADO" as const;
    default:
      return null;
  }
}

async function handleNotification(request: NextRequest) {
  const url = request.nextUrl;
  let paymentId = url.searchParams.get("data.id") ?? url.searchParams.get("id");
  let type = url.searchParams.get("type") ?? url.searchParams.get("topic");

  if (!paymentId) {
    const body = await request.json().catch(() => null);
    paymentId = body?.data?.id ?? null;
    type = type ?? body?.type ?? null;
  }

  if (type !== "payment" || !paymentId) {
    return NextResponse.json({ received: true });
  }

  // Nunca confiamos nos dados do corpo da notificação: buscamos o pagamento
  // direto na API do Mercado Pago com nosso access token para confirmar.
  const payment = await mpPayment.get({ id: paymentId });
  const orderId = payment.external_reference;
  if (!orderId) {
    return NextResponse.json({ received: true });
  }

  const newStatus = mapPaymentStatus(payment.status);

  await prisma.order.update({
    where: { id: orderId },
    data: {
      mpPaymentId: String(payment.id),
      mpStatus: payment.status ?? undefined,
      ...(newStatus ? { status: newStatus } : {}),
    },
  }).catch((err) => {
    console.error("Falha ao atualizar pedido via webhook:", err);
  });

  return NextResponse.json({ received: true });
}

export async function POST(request: NextRequest) {
  return handleNotification(request);
}

export async function GET(request: NextRequest) {
  return handleNotification(request);
}
