import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_SESSION_COOKIE,
  CUSTOMER_SESSION_MAX_AGE_SECONDS,
  createCustomerSessionValue,
  verifyMagicLinkToken,
} from "@/lib/customer-auth";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? undefined;
  const email = await verifyMagicLinkToken(token);

  if (!email) {
    return NextResponse.redirect(new URL("/conta?erro=link_invalido", request.url));
  }

  const sessionValue = await createCustomerSessionValue(email);
  const response = NextResponse.redirect(new URL("/conta/pedidos", request.url));
  response.cookies.set(CUSTOMER_SESSION_COOKIE, sessionValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CUSTOMER_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
