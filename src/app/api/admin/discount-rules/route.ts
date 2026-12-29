import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const rules = await prisma.discountRule.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(rules);
}

export async function POST(request: Request) {
  const body = await request.json();

  if (!body.name || !body.type || body.value === undefined) {
    return NextResponse.json({ error: "Campos obrigatórios faltando." }, { status: 400 });
  }

  const rule = await prisma.discountRule.create({
    data: {
      name: body.name,
      description: body.description || null,
      type: body.type,
      value: Number(body.value),
      minQuantity: Number(body.minQuantity ?? 2),
      active: body.active ?? true,
      labelStyle: body.labelStyle ?? "INLINE",
      labelBgColor: body.labelBgColor || "#5b0e18",
      labelTextColor: body.labelTextColor || "#faeec9",
      labelIconSize: Number(body.labelIconSize) || 56,
      labelFontSize: Number(body.labelFontSize) || 11,
    },
  });

  return NextResponse.json(rule, { status: 201 });
}
