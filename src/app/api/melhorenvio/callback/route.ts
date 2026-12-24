import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionCookieValue } from "@/lib/admin-auth";
import { exchangeMelhorEnvioCode } from "@/lib/melhor-envio";

const STATE_COOKIE = "me_oauth_state";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const authenticated = await verifySessionCookieValue(cookieStore.get(ADMIN_COOKIE)?.value);
  if (!authenticated) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const expectedState = cookieStore.get(STATE_COOKIE)?.value;

  const redirectBase = new URL("/admin/configuracoes", request.url);

  if (!code || !state || !expectedState || state !== expectedState) {
    redirectBase.searchParams.set("melhorenvio", "erro_state");
    return NextResponse.redirect(redirectBase);
  }

  try {
    await exchangeMelhorEnvioCode(code);
    redirectBase.searchParams.set("melhorenvio", "conectado");
  } catch (err) {
    console.error(err);
    redirectBase.searchParams.set("melhorenvio", "erro");
    const message = err instanceof Error ? err.message : String(err);
    redirectBase.searchParams.set("melhorenvio_debug", message.slice(0, 300));
  }

  const response = NextResponse.redirect(redirectBase);
  response.cookies.delete(STATE_COOKIE);
  return response;
}
