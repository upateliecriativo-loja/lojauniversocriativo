import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend, EMAIL_FROM } from "@/lib/resend";
import { createMagicLinkToken } from "@/lib/customer-auth";
import { magicLinkEmail } from "@/lib/emails/templates";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
  }

  // Não revela se o e-mail tem pedidos ou não: a resposta é sempre a mesma,
  // só enviamos o link de fato se houver pelo menos um pedido com esse e-mail.
  const hasOrders = await prisma.order.findFirst({
    where: { customerEmail: { equals: email, mode: "insensitive" } },
    select: { id: true },
  });

  if (hasOrders) {
    const token = await createMagicLinkToken(email);
    const link = `${request.nextUrl.origin}/conta/verificar?token=${token}`;
    const { subject, html } = magicLinkEmail({ link });
    try {
      await resend.emails.send({ from: EMAIL_FROM, to: email, subject, html });
    } catch (err) {
      console.error("Falha ao enviar e-mail de acesso:", err);
    }
  }

  return NextResponse.json({ ok: true });
}
