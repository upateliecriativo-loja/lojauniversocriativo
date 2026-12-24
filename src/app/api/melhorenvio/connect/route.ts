import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionCookieValue } from "@/lib/admin-auth";
import { getMelhorEnvioAuthorizeUrl } from "@/lib/melhor-envio";

const STATE_COOKIE = "me_oauth_state";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const authenticated = await verifySessionCookieValue(cookieStore.get(ADMIN_COOKIE)?.value);
  if (!authenticated) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const state = crypto.randomUUID();
  const response = NextResponse.redirect(getMelhorEnvioAuthorizeUrl(state));
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  return response;
}
