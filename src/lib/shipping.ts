import { prisma } from "@/lib/prisma";

const NOMINATIM_USER_AGENT = "UniversoParticularLoja/1.0";

type LatLon = { lat: number; lon: number };

async function getCityStateFromCep(cep: string): Promise<{ city: string; state: string } | null> {
  const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  if (!res.ok) return null;
  const data = await res.json();
  if (data.erro) return null;
  return { city: data.localidade, state: data.uf };
}

async function geocodeByCityState(city: string, state: string): Promise<LatLon | null> {
  const params = new URLSearchParams({
    city,
    state,
    country: "Brazil",
    format: "json",
    limit: "1",
  });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
    headers: { "User-Agent": NOMINATIM_USER_AGENT },
  });
  if (!res.ok) return null;
  const data: Array<{ lat: string; lon: string }> = await res.json();
  const first = data[0];
  if (!first) return null;
  return { lat: parseFloat(first.lat), lon: parseFloat(first.lon) };
}

async function geocodeCep(cep: string): Promise<LatLon | null> {
  const location = await getCityStateFromCep(cep);
  if (!location) return null;
  return geocodeByCityState(location.city, location.state);
}

function haversineKm(a: LatLon, b: LatLon): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const FREE_SHIPPING_QUOTE_ID = 1;
export const DEFAULT_SHIPPING_QUOTE_ID = 2;

export type DynamicShippingQuote = {
  id: number;
  name: string;
  priceCents: number;
  deliveryTimeDays: null;
  companyName: string;
  distanceKm: number | null;
};

/**
 * Calcula o frete por CEP de destino: grátis dentro do raio configurado em
 * Admin > Configurações (medido por geocodificação cidade/estado via ViaCEP +
 * Nominatim), ou o valor fixo padrão fora dele. Chamada tanto na cotação
 * exibida ao cliente quanto na criação do pedido, para o preço nunca depender
 * do que o cliente enviar.
 */
export async function getDynamicShippingQuote(destinationCep: string): Promise<DynamicShippingQuote> {
  const config = await prisma.siteConfig.findUnique({ where: { id: 1 } });
  const defaultShippingCents = config?.defaultShippingCents ?? 1500;
  const radiusKm = config?.freeShippingRadiusKm ?? null;

  if (radiusKm != null) {
    const originCep = (process.env.SHIPPING_ORIGIN_CEP ?? "").replace(/\D/g, "");
    try {
      const [origin, destination] = await Promise.all([
        geocodeCep(originCep),
        geocodeCep(destinationCep),
      ]);

      if (origin && destination) {
        const distanceKm = haversineKm(origin, destination);
        if (distanceKm <= radiusKm) {
          return {
            id: FREE_SHIPPING_QUOTE_ID,
            name: "Frete grátis",
            priceCents: 0,
            deliveryTimeDays: null,
            companyName: "Entrega padrão",
            distanceKm,
          };
        }
        return {
          id: DEFAULT_SHIPPING_QUOTE_ID,
          name: "Frete padrão",
          priceCents: defaultShippingCents,
          deliveryTimeDays: null,
          companyName: "Entrega padrão",
          distanceKm,
        };
      }
    } catch (err) {
      console.error("Falha ao geocodificar endereço para cálculo de frete:", err);
    }
  }

  return {
    id: DEFAULT_SHIPPING_QUOTE_ID,
    name: "Frete padrão",
    priceCents: defaultShippingCents,
    deliveryTimeDays: null,
    companyName: "Entrega padrão",
    distanceKm: null,
  };
}
