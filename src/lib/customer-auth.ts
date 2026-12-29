// Acesso do cliente à área "Minha conta" sem senha: um link mágico enviado por
// e-mail. O token (e depois o cookie de sessão) é só um payload assinado com
// HMAC + validade embutida, sem precisar de tabela no banco — mesmo esquema
// usado em admin-auth.ts.

import { cookies } from "next/headers";

export const CUSTOMER_SESSION_COOKIE = "up_customer_session";
const MAGIC_LINK_TTL_MS = 15 * 60 * 1000; // 15 minutos
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

const SECRET = process.env.CUSTOMER_AUTH_SECRET || "dev-secret-troque-em-producao";

async function hmac(message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function createToken(email: string, ttlMs: number): Promise<string> {
  const emailB64 = Buffer.from(email.trim().toLowerCase()).toString("base64url");
  const expiresAt = Date.now() + ttlMs;
  const payload = `${emailB64}.${expiresAt}`;
  const signature = await hmac(payload);
  return `${payload}.${signature}`;
}

async function verifyToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [emailB64, expiresAtStr, signature] = parts;
  const payload = `${emailB64}.${expiresAtStr}`;
  const expected = await hmac(payload);
  if (expected !== signature) return null;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return null;
  try {
    return Buffer.from(emailB64, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

export function createMagicLinkToken(email: string): Promise<string> {
  return createToken(email, MAGIC_LINK_TTL_MS);
}

export function verifyMagicLinkToken(token: string | undefined): Promise<string | null> {
  return verifyToken(token);
}

export function createCustomerSessionValue(email: string): Promise<string> {
  return createToken(email, SESSION_TTL_MS);
}

export function verifyCustomerSessionValue(value: string | undefined): Promise<string | null> {
  return verifyToken(value);
}

export const CUSTOMER_SESSION_MAX_AGE_SECONDS = SESSION_TTL_MS / 1000;

// Usado em server components/pages: lê o cookie de sessão da requisição atual
// e devolve o e-mail do cliente logado, ou null se não houver sessão válida.
export async function getCurrentCustomerEmail(): Promise<string | null> {
  const cookieStore = await cookies();
  return verifyCustomerSessionValue(cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value);
}
