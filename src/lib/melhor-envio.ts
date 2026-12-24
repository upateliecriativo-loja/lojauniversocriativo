import { prisma } from "@/lib/prisma";

const ENVIRONMENT = process.env.MELHORENVIO_ENVIRONMENT === "production" ? "production" : "sandbox";

const BASE_URL =
  ENVIRONMENT === "production"
    ? "https://melhorenvio.com.br"
    : "https://sandbox.melhorenvio.com.br";

const CLIENT_ID = process.env.MELHORENVIO_CLIENT_ID ?? "";
const CLIENT_SECRET = process.env.MELHORENVIO_CLIENT_SECRET ?? "";
const REDIRECT_URI = process.env.MELHORENVIO_REDIRECT_URI ?? "";
const USER_AGENT = process.env.MELHORENVIO_USER_AGENT ?? "Loja (contato@exemplo.com)";

const SCOPES = ["shipping-calculate", "shipping-companies"];

export function getMelhorEnvioAuthorizeUrl(state: string) {
  const query = new URLSearchParams({
    response_type: "code",
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: SCOPES.join(" "),
    state,
  });
  return `${BASE_URL}/oauth/authorize?${query.toString()}`;
}

type TokenResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
};

async function requestToken(body: Record<string, string>): Promise<TokenResponse> {
  const res = await fetch(`${BASE_URL}/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
    body: new URLSearchParams(body).toString(),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Falha ao obter token do Melhor Envio: ${res.status} ${text}`);
  }

  return res.json();
}

export async function exchangeMelhorEnvioCode(code: string) {
  const token = await requestToken({
    grant_type: "authorization_code",
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    redirect_uri: REDIRECT_URI,
    code,
  });
  await saveToken(token);
  return token;
}

async function refreshMelhorEnvioToken(refreshToken: string) {
  const token = await requestToken({
    grant_type: "refresh_token",
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    refresh_token: refreshToken,
  });
  await saveToken(token);
  return token;
}

async function saveToken(token: TokenResponse) {
  const expiresAt = new Date(Date.now() + token.expires_in * 1000);
  await prisma.siteConfig.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      melhorEnvioAccessToken: token.access_token,
      melhorEnvioRefreshToken: token.refresh_token,
      melhorEnvioExpiresAt: expiresAt,
    },
    update: {
      melhorEnvioAccessToken: token.access_token,
      melhorEnvioRefreshToken: token.refresh_token,
      melhorEnvioExpiresAt: expiresAt,
    },
  });
}

export async function getMelhorEnvioStatus() {
  const config = await prisma.siteConfig.findUnique({ where: { id: 1 } });
  const connected = Boolean(config?.melhorEnvioAccessToken);
  return { connected, expiresAt: config?.melhorEnvioExpiresAt ?? null };
}

async function getValidAccessToken(): Promise<string> {
  const config = await prisma.siteConfig.findUnique({ where: { id: 1 } });
  if (!config?.melhorEnvioAccessToken || !config.melhorEnvioRefreshToken) {
    throw new Error(
      "Melhor Envio não está conectado. Conecte em Admin > Configurações.",
    );
  }

  const expiresSoon =
    !config.melhorEnvioExpiresAt || config.melhorEnvioExpiresAt.getTime() - Date.now() < 60_000;

  if (expiresSoon) {
    const refreshed = await refreshMelhorEnvioToken(config.melhorEnvioRefreshToken);
    return refreshed.access_token;
  }

  return config.melhorEnvioAccessToken;
}

export type ShippingProduct = {
  id: string;
  width: number;
  height: number;
  length: number;
  weight: number;
  insuranceValue: number;
  quantity: number;
};

export type ShippingQuote = {
  id: number;
  name: string;
  priceCents: number;
  deliveryTimeDays: number | null;
  companyName: string;
  error?: string;
};

export async function calculateShipping({
  toPostalCode,
  products,
}: {
  toPostalCode: string;
  products: ShippingProduct[];
}): Promise<ShippingQuote[]> {
  const accessToken = await getValidAccessToken();
  const originCep = (process.env.SHIPPING_ORIGIN_CEP ?? "").replace(/\D/g, "");

  const res = await fetch(`${BASE_URL}/api/v2/me/shipment/calculate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
    body: JSON.stringify({
      from: { postal_code: originCep },
      to: { postal_code: toPostalCode.replace(/\D/g, "") },
      products: products.map((p) => ({
        id: p.id,
        width: p.width,
        height: p.height,
        length: p.length,
        weight: p.weight,
        insurance_value: p.insuranceValue,
        quantity: p.quantity,
      })),
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Falha ao calcular frete: ${res.status} ${text}`);
  }

  const data: Array<{
    id: number;
    name: string;
    price: string;
    delivery_time?: number;
    company?: { name: string };
    error?: string;
  }> = await res.json();

  return data
    .filter((item) => !item.error)
    .map((item) => ({
      id: item.id,
      name: item.name,
      priceCents: Math.round(parseFloat(item.price) * 100),
      deliveryTimeDays: item.delivery_time ?? null,
      companyName: item.company?.name ?? "",
    }));
}
