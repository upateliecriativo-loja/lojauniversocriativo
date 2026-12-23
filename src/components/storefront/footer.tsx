"use client";

import Link from "next/link";

export function StorefrontFooter() {
  return (
    <footer className="mt-20 border-t border-wine-900/10 bg-ink-900 text-sand-200">
      <div className="mx-auto max-w-6xl px-6 py-12 grid gap-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-lg text-gold-200">Universo Particular</p>
          <p className="mt-2 text-sm text-sand-300/80">
            Fotos e lembranças personalizadas para colecionar, presentear e
            deixar o dia a dia com mais personalidade.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-medium text-gold-100">Produtos</p>
          <ul className="mt-2 space-y-1 text-sand-300/80">
            <li><Link href="/loja" className="hover:text-gold-200">Todos os produtos</Link></li>
            <li><Link href="/kits" className="hover:text-gold-200">Kits com desconto</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-medium text-gold-100">Atendimento</p>
          <ul className="mt-2 space-y-1 text-sand-300/80">
            <li>contato@universoparticular.com.br</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sand-100/10 py-4 text-center text-xs text-sand-300/50">
        © {new Date().getFullYear()} Universo Particular. Todos os direitos reservados.
      </div>
    </footer>
  );
}
