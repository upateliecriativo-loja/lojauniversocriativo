import { MercadoPagoConfig, Preference, Payment } from "mercadopago";

const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN ?? "";

const client = new MercadoPagoConfig({
  accessToken,
  options: { timeout: 10000 },
});

export const mpPreference = new Preference(client);
export const mpPayment = new Payment(client);

export function centsToAmount(cents: number) {
  return Math.round(cents) / 100;
}
