import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

export async function GET() {
  const categories = await prisma.category.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(categories);
}

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.name || typeof body.name !== "string") {
    return NextResponse.json({ error: "Nome é obrigatório." }, { status: 400 });
  }
  const category = await prisma.category.create({
    data: { name: body.name, slug: slugify(body.name) },
  });
  return NextResponse.json(category, { status: 201 });
}
