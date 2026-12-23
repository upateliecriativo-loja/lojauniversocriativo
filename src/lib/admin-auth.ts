export const ADMIN_COOKIE = "up_admin_session";

const SECRET = process.env.ADMIN_AUTH_SECRET || "dev-secret-troque-em-producao";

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

export async function createSessionCookieValue(username: string): Promise<string> {
  const signature = await hmac(username);
  return `${username}.${signature}`;
}

export async function verifySessionCookieValue(value: string | undefined): Promise<boolean> {
  if (!value) return false;
  const [username, signature] = value.split(".");
  if (!username || !signature) return false;
  const expected = await hmac(username);
  return expected === signature;
}

export function checkCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD || "admin123";
  return username === expectedUser && password === expectedPass;
}
