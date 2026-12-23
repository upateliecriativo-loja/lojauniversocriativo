import { NextResponse } from "next/server";
import { ADMIN_COOKIE, checkCredentials, createSessionCookieValue } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const { username, password } = await request.json();

  if (!checkCredentials(username, password)) {
    return NextResponse.json({ error: "Usuário ou senha inválidos." }, { status: 401 });
  }

  const cookieValue = await createSessionCookieValue(username);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 dias
  });
  return response;
}
