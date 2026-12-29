import { prisma } from "@/lib/prisma";
import { calculateShipping, type ShippingProduct, type ShippingQuote } from "@/lib/melhor-envio";

export type { ShippingProduct, ShippingQuote };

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
export const FIXED_ZONE_SHIPPING_QUOTE_ID = 2;

function freeQuote(): ShippingQuote {
  return {
    id: FREE_SHIPPING_QUOTE_ID,
    name: "Frete grátis",
    priceCents: 0,
    deliveryTimeDays: null,
    companyName: "",
  };
}

function fixedQuote(priceCents: number): ShippingQuote {
  return {
    id: FIXED_ZONE_SHIPPING_QUOTE_ID,
    name: "Frete fixo",
    priceCents,
    deliveryTimeDays: null,
    companyName: "",
  };
}

// Pedidos pagos (ou além do pagamento) contam como "já comprou antes"; um
// pedido cancelado ou ainda aguardando pagamento não bloqueia o benefício de
// primeira compra.
const PURCHASED_STATUSES = ["PAGO", "EM_PRODUCAO", "ENVIADO", "ENTREGUE"] as const;

async function hasPriorPurchase(cpf: string): Promise<boolean> {
  const count = await prisma.order.count({
    where: { customerCpf: cpf, status: { in: [...PURCHASED_STATUSES] } },
  });
  return count > 0;
}

export type ResolveShippingInput = {
  cep: string;
  cpf: string;
  subtotalCents: number;
  products: ShippingProduct[];
};

/**
 * Resolve o frete de um pedido seguindo, em ordem:
 * 1. Qualquer regra de frete grátis ativa (valor mínimo, primeira compra, raio)
 * 2. A zona de valor fixo por raio, se configurada
 * 3. Melhor Envio normal, como padrão
 *
 * Chamada tanto na cotação exibida ao cliente quanto na criação do pedido,
 * para o preço final nunca depender do que o cliente enviar.
 */
export async function resolveShipping({
  cep,
  cpf,
  subtotalCents,
  products,
}: ResolveShippingInput): Promise<ShippingQuote[]> {
  const config = await prisma.siteConfig.findUnique({ where: { id: 1 } });

  if (
    config?.freeShippingByMinValueEnabled &&
    config.freeShippingMinValueCents != null &&
    subtotalCents >= config.freeShippingMinValueCents
  ) {
    return [freeQuote()];
  }

  if (config?.freeShippingFirstPurchaseEnabled && cpf) {
    const alreadyBought = await hasPriorPurchase(cpf);
    if (!alreadyBought) {
      return [freeQuote()];
    }
  }

  const radiusNeeded =
    (config?.freeShippingByRadiusEnabled && config.freeShippingRadiusKm != null) ||
    (config?.fixedShippingByRadiusEnabled &&
      config.fixedShippingRadiusKm != null &&
      config.fixedShippingPriceCents != null);

  if (radiusNeeded) {
    const originCep = (process.env.SHIPPING_ORIGIN_CEP ?? "").replace(/\D/g, "");
    try {
      const [origin, destination] = await Promise.all([geocodeCep(originCep), geocodeCep(cep)]);

      if (origin && destination) {
        const distanceKm = haversineKm(origin, destination);

        if (
          config?.freeShippingByRadiusEnabled &&
          config.freeShippingRadiusKm != null &&
          distanceKm <= config.freeShippingRadiusKm
        ) {
          return [freeQuote()];
        }

        if (
          config?.fixedShippingByRadiusEnabled &&
          config.fixedShippingRadiusKm != null &&
          config.fixedShippingPriceCents != null &&
          distanceKm <= config.fixedShippingRadiusKm
        ) {
          return [fixedQuote(config.fixedShippingPriceCents)];
        }
      }
    } catch (err) {
      console.error("Falha ao geocodificar endereço para cálculo de frete:", err);
    }
  }

  return calculateShipping({ toPostalCode: cep, products });
}
