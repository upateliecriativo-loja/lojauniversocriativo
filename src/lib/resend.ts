import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

// Enquanto o domínio não estiver verificado no Resend, use o domínio de teste
// deles (onboarding@resend.dev) via env var — troque para algo como
// "Universo Particular <pedidos@universoparticular.art.br>" assim que verificar.
export const EMAIL_FROM = process.env.RESEND_FROM_EMAIL || "Universo Particular <onboarding@resend.dev>";
