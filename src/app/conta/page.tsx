import { cookies } from "next/headers";
import Link from "next/link";
import { CUSTOMER_SESSION_COOKIE, verifyCustomerSessionValue } from "@/lib/customer-auth";
import { RequestAccessForm } from "@/components/account/request-access-form";

export const dynamic = "force-dynamic";

export default async function ContaPage() {
  const cookieStore = await cookies();
  const email = await verifyCustomerSessionValue(cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value);

  if (email) {
    return (
      <div>
        <h1 className="font-display text-3xl text-wine-800">Minha conta</h1>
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
      <h1 className="font-display text-3xl text-wine-800">Minha conta</h1>
      <p className="mt-2 text-ink-900/60">
        Acompanhe seus pedidos sem precisar de senha: digite o e-mail usado na
        compra e enviamos um link de acesso.
      </p>
      <div className="mt-6">
        <RequestAccessForm />
      </div>
    </div>
  );
}
