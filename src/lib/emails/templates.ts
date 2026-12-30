import { formatCents } from "@/lib/format";

function wrapper(bodyHtml: string): string {
  return `
  <div style="background:#fdf8ec;padding:32px 16px;font-family:Georgia,'Times New Roman',serif;color:#130a08;">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid rgba(91,14,24,0.1);">
      <div style="background:#5b0e18;padding:24px;text-align:center;">
        <span style="font-size:20px;color:#faeec9;letter-spacing:0.02em;">Universo Particular</span>
      </div>
      <div style="padding:28px 28px 32px;">
        ${bodyHtml}
      </div>
      <div style="padding:16px 28px;border-top:1px solid rgba(91,14,24,0.08);">
        <p style="margin:0;font-size:11px;color:#130a0880;font-family:Arial,sans-serif;line-height:1.5;">
          Este é um e-mail automático — não é possível responder a ele. Precisa falar com a gente?
          Chama no WhatsApp: <a href="https://wa.me/5547992817075" style="color:#5b0e18;">(47) 99281-7075</a>.
        </p>
      </div>
    </div>
  </div>`;
}

function button(href: string, label: string): string {
  return `<a href="${href}" style="display:inline-block;margin-top:20px;padding:12px 28px;border-radius:999px;background:linear-gradient(to right,#dda935,#a9792c);color:#130a08;font-weight:600;text-decoration:none;font-family:Arial,sans-serif;font-size:14px;">${label}</a>`;
}

export function magicLinkEmail({ link }: { link: string }) {
  return {
    subject: "Acesse seus pedidos — Universo Particular",
    html: wrapper(`
      <p style="margin:0 0 8px;font-size:16px;">Olá!</p>
      <p style="margin:0 0 4px;font-size:15px;line-height:1.5;">
        Clique no botão abaixo para ver seus pedidos na Universo Particular. Este link
        é válido por 15 minutos e só pode ser usado uma vez.
      </p>
      ${button(link, "Ver meus pedidos")}
      <p style="margin:24px 0 0;font-size:12px;color:#130a0899;">
        Se você não pediu este acesso, pode ignorar este e-mail com segurança.
      </p>
    `),
  };
}

export function orderReceivedEmail({
  orderId,
  customerName,
  totalCents,
  trackLink,
}: {
  orderId: string;
  customerName: string;
  totalCents: number;
  trackLink: string;
}) {
  return {
    subject: `Recebemos seu pedido #${orderId.slice(-8).toUpperCase()}`,
    html: wrapper(`
      <p style="margin:0 0 8px;font-size:16px;">Olá, ${customerName}!</p>
      <p style="margin:0 0 4px;font-size:15px;line-height:1.5;">
        Recebemos seu pedido <strong>#${orderId.slice(-8).toUpperCase()}</strong>, no valor de
        <strong>${formatCents(totalCents)}</strong>. Assim que o pagamento for confirmado,
        avisamos por aqui.
      </p>
      ${button(trackLink, "Acompanhar pedido")}
    `),
  };
}

export function newOrderAdminEmail({
  orderId,
  customerName,
  customerEmail,
  totalCents,
  adminLink,
}: {
  orderId: string;
  customerName: string;
  customerEmail: string;
  totalCents: number;
  adminLink: string;
}) {
  return {
    subject: `Novo pedido #${orderId.slice(-8).toUpperCase()} — ${formatCents(totalCents)}`,
    html: wrapper(`
      <p style="margin:0 0 8px;font-size:16px;">Novo pedido recebido!</p>
      <p style="margin:0 0 4px;font-size:15px;line-height:1.5;">
        <strong>${customerName}</strong> (${customerEmail}) fez o pedido
        <strong>#${orderId.slice(-8).toUpperCase()}</strong>, no valor de
        <strong>${formatCents(totalCents)}</strong>.
      </p>
      ${button(adminLink, "Ver pedido no admin")}
    `),
  };
}

export function paymentApprovedEmail({
  orderId,
  customerName,
  totalCents,
  trackLink,
}: {
  orderId: string;
  customerName: string;
  totalCents: number;
  trackLink: string;
}) {
  return {
    subject: `Pagamento aprovado — pedido #${orderId.slice(-8).toUpperCase()}`,
    html: wrapper(`
      <p style="margin:0 0 8px;font-size:16px;">Olá, ${customerName}!</p>
      <p style="margin:0 0 4px;font-size:15px;line-height:1.5;">
        Seu pagamento do pedido <strong>#${orderId.slice(-8).toUpperCase()}</strong>
        (${formatCents(totalCents)}) foi aprovado. Já vamos começar a preparar tudo
        com carinho ✨
      </p>
      ${button(trackLink, "Acompanhar pedido")}
    `),
  };
}
