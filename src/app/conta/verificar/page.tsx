import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  CUSTOMER_SESSION_COOKIE,
  CUSTOMER_SESSION_MAX_AGE_SECONDS,
  createCustomerSessionValue,
  verifyMagicLinkToken,
} from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export default async function VerificarAcessoPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const email = await verifyMagicLinkToken(token);

  if (!email) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <h1 className="font-display text-2xl text-wine-800">Link inválido ou expirado</h1>
        <p className="mt-2 text-ink-900/60">
          Peça um novo link de acesso na página{" "}
          <a href="/conta" className="text-wine-700 hover:underline">
            Minha conta
          </a>
          .
        </p>
      </div>
    );
  }

  const sessionValue = await createCustomerSessionValue(email);
  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_SESSION_COOKIE, sessionValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CUSTOMER_SESSION_MAX_AGE_SECONDS,
  });

  redirect("/conta/pedidos");
}
