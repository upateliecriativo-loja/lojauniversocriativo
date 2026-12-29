import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CUSTOMER_SESSION_COOKIE, verifyCustomerSessionValue } from "@/lib/customer-auth";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> },
) {
  const email = await verifyCustomerSessionValue(request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value);
  if (!email) {
    return NextResponse.json({ error: "Faça login para favoritar produtos." }, { status: 401 });
  }

  const { productId } = await params;
  await prisma.favorite.deleteMany({ where: { email, productId } });
  return NextResponse.json({ ok: true });
}
