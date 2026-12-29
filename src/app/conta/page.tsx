import { cookies } from "next/headers";
import Link from "next/link";
import { CUSTOMER_SESSION_COOKIE, verifyCustomerSessionValue } from "@/lib/customer-auth";
import { RequestAccessForm } from "@/components/account/request-access-form";
import { SectionTitle } from "@/components/storefront/section-title";

export const dynamic = "force-dynamic";

export default async function ContaPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const cookieStore = await cookies();
  const email = await verifyCustomerSessionValue(cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value);
  const { erro } = await searchParams;

  if (email) {
    return (
      <div>
        <SectionTitle className="text-3xl">Minha conta</SectionTitle>
        <p className="mt-2 text-ink-900/60">
          Você está conectado como {email}.{" "}
          <Link href="/conta/pedidos" className="text-wine-700 hover:underline">
            Ver meus pedidos →
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <SectionTitle className="text-3xl">Minha conta</SectionTitle>
      <p className="mt-2 text-ink-900/60">
        Acompanhe seus pedidos sem precisar de senha: digite o e-mail usado na
        compra e enviamos um link de acesso.
      </p>
      {erro === "link_invalido" ? (
        <p className="mt-4 rounded-lg bg-wine-50 px-3 py-2 text-sm text-wine-700">
          Esse link de acesso é inválido ou expirou. Peça um novo abaixo.
        </p>
      ) : null}
      <div className="mt-6">
        <RequestAccessForm />
      </div>
    </div>
  );
}
