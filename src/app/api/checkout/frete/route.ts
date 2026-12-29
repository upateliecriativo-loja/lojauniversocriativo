import { NextRequest, NextResponse } from "next/server";
import { getDynamicShippingQuote } from "@/lib/shipping";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const cep = typeof body?.cep === "string" ? body.cep.replace(/\D/g, "") : "";

  if (cep.length !== 8) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  try {
    const quote = await getDynamicShippingQuote(cep);
    return NextResponse.json({ quotes: [quote] });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Não foi possível calcular o frete." }, { status: 502 });
  }
}
