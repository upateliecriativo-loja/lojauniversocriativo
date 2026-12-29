"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/cart-context";
import { formatCents } from "@/lib/format";

type ShippingQuote = {
  id: number;
  name: string;
  priceCents: number;
  deliveryTimeDays: number | null;
  companyName: string;
};

type AppliedCoupon = {
  code: string;
  name: string | null;
  percent: number;
  discountCents: number;
};

export function CheckoutContent() {
  const router = useRouter();
  const { items, subtotalCents, clear } = useCart();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");

  const [zipCode, setZipCode] = useState("");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");

  const [quotes, setQuotes] = useState<ShippingQuote[] | null>(null);
  const [selectedQuoteId, setSelectedQuoteId] = useState<number | null>(null);
  const [calculatingShipping, setCalculatingShipping] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const selectedQuote = quotes?.find((q) => q.id === selectedQuoteId) ?? null;
  const discountCents = appliedCoupon?.discountCents ?? 0;
  const totalCents = subtotalCents - discountCents + (selectedQuote?.priceCents ?? 0);

  async function handleApplyCoupon() {
    setCouponError(null);
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await fetch("/api/checkout/cupom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotalCents }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cupom inválido.");
      setAppliedCoupon(data);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : "Erro ao aplicar cupom.");
    } finally {
      setApplyingCoupon(false);
    }
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  }

  async function handleCepBlur() {
    const digits = zipCode.replace(/\D/g, "");
    if (digits.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setStreet(data.logradouro || "");
        setDistrict(data.bairro || "");
        setCity(data.localidade || "");
        setState(data.uf || "");
      }
    } catch {
      // autofill é um bônus; se falhar o cliente preenche manualmente
    }
  }

  async function handleCalculateShipping() {
    setError(null);
    const digits = zipCode.replace(/\D/g, "");
    if (digits.length !== 8) {
      setError("Informe um CEP válido.");
      return;
    }
    setCalculatingShipping(true);
    setQuotes(null);
    setSelectedQuoteId(null);
    try {
      const res = await fetch("/api/checkout/frete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cep: digits,
          cpf: cpf.replace(/\D/g, ""),
          subtotalCents,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
            kitId: i.kitId,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível calcular o frete.");
      if (!data.quotes || data.quotes.length === 0) {
        setError("Nenhuma opção de frete disponível para este CEP.");
        return;
      }
      setQuotes(data.quotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao calcular frete.");
    } finally {
      setCalculatingShipping(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedQuoteId) {
      setError("Calcule e escolha uma opção de frete antes de continuar.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout/criar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, email, cpf, phone },
          address: {
            recipient: name,
            zipCode,
            street,
            number,
            complement,
            district,
            city,
            state,
          },
          shippingServiceId: selectedQuoteId,
          couponCode: appliedCoupon?.code ?? null,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            finishId: i.finishId,
            quantity: i.quantity,
            isKitBuilder: i.isKitBuilder,
            kitId: i.kitId,
            personalization: i.personalization,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível finalizar o pedido.");
      clear();
      window.location.href = data.initPoint;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao finalizar pedido.");
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12 text-center">
        <p className="text-ink-900/60">Seu carrinho está vazio.</p>
        <Link href="/loja" className="mt-4 inline-block text-wine-700 hover:underline">
          Ver produtos →
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="font-display text-3xl text-wine-800">Finalizar compra</h1>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
            <h2 className="font-display text-lg text-wine-800">Seus dados</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Nome completo"
                className="input sm:col-span-2"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                required
                type="email"
                placeholder="E-mail"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                required
                placeholder="CPF"
                className="input"
                value={cpf}
                onChange={(e) => setCpf(e.target.value)}
              />
              <input
                placeholder="Telefone / WhatsApp"
                className="input sm:col-span-2"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-wine-900/10 bg-white p-6">
            <h2 className="font-display text-lg text-wine-800">Endereço de entrega</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-6">
              <input
                required
                placeholder="CEP"
                className="input sm:col-span-2"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                onBlur={handleCepBlur}
              />
              <input
                required
                placeholder="Rua"
                className="input sm:col-span-4"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
              <input
                required
                placeholder="Número"
                className="input sm:col-span-2"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
              />
              <input
                placeholder="Complemento"
                className="input sm:col-span-4"
                value={complement}
                onChange={(e) => setComplement(e.target.value)}
              />
              <input
                required
                placeholder="Bairro"
                className="input sm:col-span-3"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
              <input
                required
                placeholder="Cidade"
                className="input sm:col-span-2"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <input
                required
                placeholder="UF"
                maxLength={2}
                className="input sm:col-span-1"
                value={state}
                onChange={(e) => setState(e.target.value.toUpperCase())}
              />
            </div>

            <button
              type="button"
              onClick={handleCalculateShipping}
              disabled={calculatingShipping}
              className="mt-4 rounded-full border border-wine-700 px-4 py-2 text-sm font-medium text-wine-700 hover:bg-wine-50 disabled:opacity-50"
            >
              {calculatingShipping ? "Calculando..." : "Calcular frete"}
            </button>

            {quotes ? (
              <div className="mt-4 space-y-2">
                {quotes.map((q) => (
                  <label
                    key={q.id}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                      selectedQuoteId === q.id
                        ? "border-wine-700 bg-wine-50"
                        : "border-wine-900/15"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={selectedQuoteId === q.id}
                        onChange={() => setSelectedQuoteId(q.id)}
                      />
                      <span>
                        {q.companyName ? `${q.companyName} - ` : ""}
                        {q.name}
                        {q.deliveryTimeDays ? ` (${q.deliveryTimeDays} dias úteis)` : ""}
                      </span>
                    </span>
                    <span className="font-medium text-wine-800">{formatCents(q.priceCents)}</span>
                  </label>
                ))}
              </div>
            ) : null}
          </section>
        </div>

        <div className="h-fit space-y-4 rounded-2xl border border-wine-900/10 bg-white p-6">
          <div>
            {appliedCoupon ? (
              <div className="flex items-center justify-between rounded-xl border border-wine-700/30 bg-wine-50 px-4 py-2.5 text-sm">
                <span className="text-wine-800">
                  Cupom <strong>{appliedCoupon.code}</strong> ({appliedCoupon.percent}% off)
                </span>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="text-xs font-medium text-wine-700 hover:underline"
                >
                  Remover
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  placeholder="Cupom de desconto"
                  className="input"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={applyingCoupon}
                  className="shrink-0 rounded-full border border-wine-700 px-4 py-2 text-sm font-medium text-wine-700 hover:bg-wine-50 disabled:opacity-50"
                >
                  {applyingCoupon ? "..." : "Aplicar"}
                </button>
              </div>
            )}
            {couponError ? <p className="mt-2 text-sm text-wine-700">{couponError}</p> : null}
          </div>

          <div className="flex justify-between text-sm text-ink-900/70">
            <span>Subtotal</span>
            <span>{formatCents(subtotalCents)}</span>
          </div>
          {discountCents > 0 ? (
            <div className="flex justify-between text-sm text-wine-700">
              <span>Desconto ({appliedCoupon?.code})</span>
              <span>-{formatCents(discountCents)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-sm text-ink-900/70">
            <span>Frete</span>
            <span>{selectedQuote ? formatCents(selectedQuote.priceCents) : "—"}</span>
          </div>
          <div className="flex justify-between border-t border-wine-900/10 pt-3 text-base font-semibold text-wine-800">
            <span>Total</span>
            <span>{formatCents(totalCents)}</span>
          </div>

          {error ? <p className="text-sm text-wine-700">{error}</p> : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-wine-700 px-6 py-3 text-sm font-semibold text-gold-100 hover:bg-wine-800 disabled:opacity-50"
          >
            {submitting ? "Processando..." : "Ir para pagamento"}
          </button>
        </div>
      </form>
    </div>
  );
}
