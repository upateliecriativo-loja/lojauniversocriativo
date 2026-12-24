"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { formatCents } from "@/lib/format";

export function CarrinhoContent() {
  const { items, removeItem, updateQuantity, subtotalCents } = useCart();

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="font-display text-3xl text-wine-800">Seu carrinho</h1>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-wine-900/20 p-10 text-center text-ink-900/60">
          <p>Seu carrinho está vazio.</p>
          <Link href="/loja" className="mt-4 inline-block text-wine-700 hover:underline">
            Ver produtos →
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 rounded-2xl border border-wine-900/10 bg-white p-4"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.personalization.images[0] || item.image}
                    alt={item.productName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-ink-900">{item.productName}</p>
                      {item.kitName ? (
                        <p className="text-xs text-wine-700">Kit: {item.kitName}</p>
                      ) : item.isKitBuilder ? (
                        <p className="text-xs text-wine-700">Parte do seu kit montado</p>
                      ) : null}
                      {item.variantName ? (
                        <p className="text-sm text-ink-900/60">{item.variantName}</p>
                      ) : null}
                      {item.finishName ? (
                        <p className="text-sm text-ink-900/60">Acabamento: {item.finishName}</p>
                      ) : null}
                      <p className="text-xs text-ink-900/50">
                        {item.personalization.images.length > 1
                          ? `${item.personalization.images.length} foto(s) escolhidas`
                          : item.personalization.mode === "upload"
                            ? `${item.personalization.images.length} foto(s) enviada(s)`
                            : "Modelo pronto escolhido"}
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-ink-900/40 hover:text-wine-700"
                      aria-label="Remover item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 rounded-full border border-wine-900/15 px-2 py-1">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 text-ink-900/60 hover:text-wine-700"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 text-ink-900/60 hover:text-wine-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="font-medium text-wine-800">
                      {formatCents(item.unitPriceCents * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-2xl border border-wine-900/10 bg-white p-6">
            <div className="flex justify-between text-sm text-ink-900/70">
              <span>Subtotal</span>
              <span>{formatCents(subtotalCents)}</span>
            </div>
            <p className="mt-2 text-xs text-ink-900/50">
              Frete calculado na próxima etapa.
            </p>
            <Link
              href="/checkout"
              className="mt-6 block w-full rounded-full bg-wine-700 px-6 py-3 text-center text-sm font-semibold text-gold-100 hover:bg-wine-800"
            >
              Finalizar compra
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
